import type {
  CreateTrainingInput,
  PaginationMeta,
  PaginationQuery,
  UpdateTrainingInput,
} from "@aerofolio/shared";
import { prisma } from "../../lib/prisma.js";
import AppError from "../../utils/appError.util.js";
import { deleteLocalFile } from "../../utils/file.util.js";

const formatTraining = (item: {
  id: string;
  name: string;
  organizer: string;
  membership_period: string;
  evidence_url: string;
  created_at: Date;
  updated_at: Date;
}) => ({
  id: item.id,
  title: item.name,
  organizer: item.organizer,
  year: Number.parseInt(item.membership_period, 10) || item.created_at.getFullYear(),
  evidence_url: item.evidence_url || null,
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const listTrainings = async (studentProfileId: string, query: PaginationQuery) => {
  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const [items, totalItems] = await Promise.all([
    prisma.studentTraining.findMany({
      where: { student_profile_id: studentProfileId },
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
    }),
    prisma.studentTraining.count({
      where: { student_profile_id: studentProfileId },
    }),
  ]);

  const meta: PaginationMeta = {
    page,
    limit,
    total_items: totalItems,
    total_pages: Math.ceil(totalItems / limit),
  };

  return {
    data: items.map(formatTraining),
    meta,
  };
};

const createTraining = async (
  studentProfileId: string,
  input: CreateTrainingInput,
  filename?: string,
) => {
  const evidenceUrl = filename ? `/uploads/trainings/${filename}` : "";

  const created = await prisma.studentTraining.create({
    data: {
      student_profile_id: studentProfileId,
      name: input.title,
      organizer: input.organizer,
      membership_period: String(input.year),
      evidence_url: evidenceUrl,
    },
  });

  return formatTraining(created);
};

const updateTraining = async (
  studentProfileId: string,
  id: string,
  input: UpdateTrainingInput,
  filename?: string,
) => {
  const newEvidenceUrl = filename ? `/uploads/trainings/${filename}` : undefined;

  const existing = await prisma.studentTraining.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_url: true,
    },
  });

  if (!existing) {
    if (newEvidenceUrl) await deleteLocalFile(newEvidenceUrl);
    throw new AppError("Training not found", 404);
  }

  if (existing.student_profile_id !== studentProfileId) {
    if (newEvidenceUrl) await deleteLocalFile(newEvidenceUrl);
    throw new AppError("Forbidden", 403);
  }

  const updated = await prisma.studentTraining.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { name: input.title } : {}),
      ...(input.organizer !== undefined ? { organizer: input.organizer } : {}),
      ...(input.year !== undefined ? { membership_period: String(input.year) } : {}),
      ...(newEvidenceUrl !== undefined ? { evidence_url: newEvidenceUrl } : {}),
    },
  });

  if (newEvidenceUrl && existing.evidence_url) {
    await deleteLocalFile(existing.evidence_url);
  }

  return formatTraining(updated);
};

const deleteTraining = async (studentProfileId: string, id: string) => {
  const existing = await prisma.studentTraining.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_url: true,
    },
  });

  if (!existing) {
    throw new AppError("Training not found", 404);
  }

  if (existing.student_profile_id !== studentProfileId) {
    throw new AppError("Forbidden", 403);
  }

  await prisma.studentTraining.delete({ where: { id } });
  await deleteLocalFile(existing.evidence_url);
};

export const trainingService = {
  listTrainings,
  createTraining,
  updateTraining,
  deleteTraining,
};
