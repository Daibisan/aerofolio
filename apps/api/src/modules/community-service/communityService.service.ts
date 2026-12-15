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
  evidence_urls: string[];
  created_at: Date;
  updated_at: Date;
}) => ({
  id: item.id,
  title: item.name,
  year: item.event_date.getFullYear(),
  description: item.description,
  evidence_urls: item.evidence_urls,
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
  filenames: string[] = [],
) => {
  const evidenceUrls = filenames.map(
    (name) => `/uploads/community-services/${name}`,
  );

  const created = await prisma.studentCommunityService.create({
    data: {
      student_profile_id: studentProfileId,
      name: input.title,
      event_date: new Date(`${input.year}-01-01`),
      description: input.description ?? null,
      evidence_urls: evidenceUrls,
    },
  });

  return formatCommunityService(created);
};

const updateCommunityService = async (
  studentProfileId: string,
  id: string,
  input: UpdateCommunityServiceInput,
  newFilenames: string[] = [],
) => {
  const newEvidenceUrls = newFilenames.map(
    (name) => `/uploads/community-services/${name}`,
  );

  const existing = await prisma.studentCommunityService.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_urls: true,
    },
  });

  if (!existing) {
    await Promise.all(newEvidenceUrls.map((url) => deleteLocalFile(url)));
    throw new AppError("Community service not found", 404);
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

  const updated = await prisma.studentCommunityService.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { name: input.title } : {}),
      ...(input.year !== undefined
        ? { event_date: new Date(`${input.year}-01-01`) }
        : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      evidence_urls: finalEvidenceUrls,
    },
  });

  const removedUrls = existing.evidence_urls.filter((url) => removeSet.has(url));
  if (removedUrls.length > 0) {
    await Promise.all(removedUrls.map((url) => deleteLocalFile(url)));
  }

  return formatCommunityService(updated);
};

const deleteCommunityService = async (studentProfileId: string, id: string) => {
  const existing = await prisma.studentCommunityService.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_urls: true,
    },
  });

  if (!existing) {
    throw new AppError("Community service not found", 404);
  }

  if (existing.student_profile_id !== studentProfileId) {
    throw new AppError("Forbidden", 403);
  }

  await prisma.studentCommunityService.delete({ where: { id } });
  await Promise.all(existing.evidence_urls.map((url) => deleteLocalFile(url)));
};

export const communityServiceService = {
  listCommunityServices,
  createCommunityService,
  updateCommunityService,
  deleteCommunityService,
};