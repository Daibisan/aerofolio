import type {
  AchievementQuery,
  CreateAchievementInput,
  PaginationMeta,
  UpdateAchievementInput,
} from "@aerofolio/shared";
import type { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import AppError from "../../utils/appError.util.js";
import { deleteLocalFile } from "../../utils/file.util.js";

const formatAchievement = (item: {
  id: string;
  name: string;
  category: "academic" | "non_academic";
  level: string | null;
  organizer: string;
  year: number;
  rank_obtained: string;
  evidence_url: string;
  status: "pending" | "verified" | "rejected";
  rejection_reason: string | null;
  created_at: Date;
  updated_at: Date;
}) => ({
  id: item.id,
  title: item.name,
  category: item.category,
  level: item.level,
  organizer: item.organizer,
  year: item.year,
  rank_obtained: item.rank_obtained,
  evidence_url: item.evidence_url,
  status: item.status,
  rejection_reason: item.rejection_reason,
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const listAchievements = async (
  studentProfileId: string,
  query: AchievementQuery,
) => {
  const { page, limit, status, category } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.StudentAchievementWhereInput = {
    student_profile_id: studentProfileId,
    ...(status ? { status } : {}),
    ...(category ? { category } : {}),
  };

  const [items, totalItems] = await Promise.all([
    prisma.studentAchievement.findMany({
      where,
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
    }),
    prisma.studentAchievement.count({ where }),
  ]);

  const meta: PaginationMeta = {
    page,
    limit,
    total_items: totalItems,
    total_pages: Math.ceil(totalItems / limit),
  };

  return {
    data: items.map(formatAchievement),
    meta,
  };
};

const createAchievement = async (
  studentProfileId: string,
  input: CreateAchievementInput,
  filename: string,
) => {
  const evidenceUrl = `/uploads/achievements/${filename}`;

  const created = await prisma.studentAchievement.create({
    data: {
      student_profile_id: studentProfileId,
      name: input.title,
      category: input.category,
      level: input.level,
      organizer: input.organizer,
      year: input.year,
      rank_obtained: input.rank_obtained,
      evidence_url: evidenceUrl,
      status: "pending",
    },
  });

  return formatAchievement(created);
};

const updateAchievement = async (
  studentProfileId: string,
  id: string,
  input: UpdateAchievementInput,
  filename?: string,
) => {
  const newEvidenceUrl = filename ? `/uploads/achievements/${filename}` : undefined;

  const existing = await prisma.studentAchievement.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_url: true,
    },
  });

  if (!existing) {
    if (newEvidenceUrl) await deleteLocalFile(newEvidenceUrl);
    throw new AppError("Achievement not found", 404);
  }

  if (existing.student_profile_id !== studentProfileId) {
    if (newEvidenceUrl) await deleteLocalFile(newEvidenceUrl);
    throw new AppError("Forbidden", 403);
  }

  const updated = await prisma.studentAchievement.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { name: input.title } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.level !== undefined ? { level: input.level } : {}),
      ...(input.organizer !== undefined ? { organizer: input.organizer } : {}),
      ...(input.year !== undefined ? { year: input.year } : {}),
      ...(input.rank_obtained !== undefined
        ? { rank_obtained: input.rank_obtained }
        : {}),
      ...(newEvidenceUrl !== undefined ? { evidence_url: newEvidenceUrl } : {}),
      // Resubmit flow: any PATCH resets status to pending and clears rejection_reason
      status: "pending",
      rejection_reason: null,
    },
  });

  if (newEvidenceUrl && existing.evidence_url) {
    await deleteLocalFile(existing.evidence_url);
  }

  return formatAchievement(updated);
};

const deleteAchievement = async (studentProfileId: string, id: string) => {
  const existing = await prisma.studentAchievement.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_url: true,
    },
  });

  if (!existing) {
    throw new AppError("Achievement not found", 404);
  }

  if (existing.student_profile_id !== studentProfileId) {
    throw new AppError("Forbidden", 403);
  }

  await prisma.studentAchievement.delete({ where: { id } });
  await deleteLocalFile(existing.evidence_url);
};

export const achievementService = {
  listAchievements,
  createAchievement,
  updateAchievement,
  deleteAchievement,
};
