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
  evidence_urls: string[];
  created_at: Date;
  updated_at: Date;
}) => ({
  id: item.id,
  title: item.name,
  organizer: item.organizer,
  year: Number.parseInt(item.membership_period, 10) || item.created_at.getFullYear(),
  evidence_urls: item.evidence_urls,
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
  filenames: string[] = [],
) => {
  const evidenceUrls = filenames.map((name) => `/uploads/trainings/${name}`);

  const created = await prisma.studentTraining.create({
    data: {
      student_profile_id: studentProfileId,
      name: input.title,
      organizer: input.organizer,
      membership_period: String(input.year),
      evidence_urls: evidenceUrls,
    },
  });

  return formatTraining(created);
};

const updateTraining = async (
  studentProfileId: string,
  id: string,
  input: UpdateTrainingInput,
  newFilenames: string[] = [],
) => {
  const newEvidenceUrls = newFilenames.map(
    (name) => `/uploads/trainings/${name}`,
  );

  const existing = await prisma.studentTraining.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_urls: true,
    },
  });

  if (!existing) {
    await Promise.all(newEvidenceUrls.map((url) => deleteLocalFile(url)));
    throw new AppError("Training not found", 404);
  }

  if (existing.student_profile_id !== studentProfileId) {
    await Promise.all(newEvidenceUrls.map((url) => deleteLocalFile(url)));
    throw new AppError("Forbidden", 403);
  }

  const removeSet = new Set(input.remove_evidence_urls ?? []);
  const keptUrls = existing.evidence_urls.filter((url) => !removeSet.has(url));
  const finalEvidenceUrls = [...keptUrls, ...newEvidenceUrls];

  if (finalEvidenceUrls.length > 5) {
    await Promise.all(newEvidenceUrls.map((url) => deleteLocalFile(url)));
    throw new AppError("Validation Error", 400, [
      { field: "evidence", message: "Maximum 5 evidence files allowed" },
    ]);
  }

  const updated = await prisma.studentTraining.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { name: input.title } : {}),
      ...(input.organizer !== undefined ? { organizer: input.organizer } : {}),
      ...(input.year !== undefined ? { membership_period: String(input.year) } : {}),
      evidence_urls: finalEvidenceUrls,
    },
  });

  const removedUrls = existing.evidence_urls.filter((url) => removeSet.has(url));
  if (removedUrls.length > 0) {
    await Promise.all(removedUrls.map((url) => deleteLocalFile(url)));
  }

  return formatTraining(updated);
};

const deleteTraining = async (studentProfileId: string, id: string) => {
  const existing = await prisma.studentTraining.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_urls: true,
    },
  });

  if (!existing) {
    throw new AppError("Training not found", 404);
  }

  if (existing.student_profile_id !== studentProfileId) {
    throw new AppError("Forbidden", 403);
  }

  await prisma.studentTraining.delete({ where: { id } });
  await Promise.all(existing.evidence_urls.map((url) => deleteLocalFile(url)));
};

export const trainingService = {
  listTrainings,
  createTraining,
  updateTraining,
  deleteTraining,
};