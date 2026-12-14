import type {
  CreateCommunityServiceInput,
  PaginationMeta,
  PaginationQuery,
  UpdateCommunityServiceInput,
} from "@aerofolio/shared";
import { prisma } from "../../lib/prisma.js";
import AppError from "../../utils/appError.util.js";
import { deleteLocalFile } from "../../utils/file.util.js";

const formatCommunityService = (item: {
  id: string;
  name: string;
  event_date: Date;
  description: string | null;
  evidence_url: string;
  created_at: Date;
  updated_at: Date;
}) => ({
  id: item.id,
  title: item.name,
  year: item.event_date.getFullYear(),
  description: item.description,
  evidence_url: item.evidence_url || null,
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const listCommunityServices = async (
  studentProfileId: string,
  query: PaginationQuery,
) => {
  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const [items, totalItems] = await Promise.all([
    prisma.studentCommunityService.findMany({
      where: { student_profile_id: studentProfileId },
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
    }),
    prisma.studentCommunityService.count({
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
    data: items.map(formatCommunityService),
    meta,
  };
};

const createCommunityService = async (
  studentProfileId: string,
  input: CreateCommunityServiceInput,
  filename?: string,
) => {
  const evidenceUrl = filename ? `/uploads/community-services/${filename}` : "";

  const created = await prisma.studentCommunityService.create({
    data: {
      student_profile_id: studentProfileId,
      name: input.title,
      event_date: new Date(`${input.year}-01-01`),
      description: input.description ?? null,
      evidence_url: evidenceUrl,
    },
  });

  return formatCommunityService(created);
};

const updateCommunityService = async (
  studentProfileId: string,
  id: string,
  input: UpdateCommunityServiceInput,
  filename?: string,
) => {
  const newEvidenceUrl = filename
    ? `/uploads/community-services/${filename}`
    : undefined;

  const existing = await prisma.studentCommunityService.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_url: true,
    },
  });

  if (!existing) {
    if (newEvidenceUrl) await deleteLocalFile(newEvidenceUrl);
    throw new AppError("Community service not found", 404);
  }

  if (existing.student_profile_id !== studentProfileId) {
    if (newEvidenceUrl) await deleteLocalFile(newEvidenceUrl);
    throw new AppError("Forbidden", 403);
  }

  const updated = await prisma.studentCommunityService.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { name: input.title } : {}),
      ...(input.year !== undefined
        ? { event_date: new Date(`${input.year}-01-01`) }
        : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(newEvidenceUrl !== undefined ? { evidence_url: newEvidenceUrl } : {}),
    },
  });

  if (newEvidenceUrl && existing.evidence_url) {
    await deleteLocalFile(existing.evidence_url);
  }

  return formatCommunityService(updated);
};

const deleteCommunityService = async (studentProfileId: string, id: string) => {
  const existing = await prisma.studentCommunityService.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_url: true,
    },
  });

  if (!existing) {
    throw new AppError("Community service not found", 404);
  }

  if (existing.student_profile_id !== studentProfileId) {
    throw new AppError("Forbidden", 403);
  }

  await prisma.studentCommunityService.delete({ where: { id } });
  await deleteLocalFile(existing.evidence_url);
};

export const communityServiceService = {
  listCommunityServices,
  createCommunityService,
  updateCommunityService,
  deleteCommunityService,
};
