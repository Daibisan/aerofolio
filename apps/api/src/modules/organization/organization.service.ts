import type {
  CreateOrganizationInput,
  PaginationMeta,
  PaginationQuery,
  UpdateOrganizationInput,
} from "@aerofolio/shared";
import { prisma } from "../../lib/prisma.js";
import AppError from "../../utils/appError.util.js";
import { deleteLocalFile } from "../../utils/file.util.js";

const formatOrganization = (item: {
  id: string;
  name: string;
  position: string;
  membership_period: string;
  description: string | null;
  evidence_urls: string[];
  created_at: Date;
  updated_at: Date;
}) => ({
  id: item.id,
  organization_name: item.name,
  role: item.position,
  period: item.membership_period,
  description: item.description,
  evidence_urls: item.evidence_urls,
  created_at: item.created_at,
  updated_at: item.updated_at,
});

const listOrganizations = async (
  studentProfileId: string,
  query: PaginationQuery,
) => {
  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const [items, totalItems] = await Promise.all([
    prisma.studentOrganization.findMany({
      where: { student_profile_id: studentProfileId },
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
    }),
    prisma.studentOrganization.count({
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
    data: items.map(formatOrganization),
    meta,
  };
};

const createOrganization = async (
  studentProfileId: string,
  input: CreateOrganizationInput,
  filenames: string[] = [],
) => {
  const evidenceUrls = filenames.map((name) => `/uploads/organizations/${name}`);

  const created = await prisma.studentOrganization.create({
    data: {
      student_profile_id: studentProfileId,
      name: input.organization_name,
      position: input.role,
      membership_period: input.period,
      description: input.description ?? null,
      evidence_urls: evidenceUrls,
    },
  });

  return formatOrganization(created);
};

const updateOrganization = async (
  studentProfileId: string,
  id: string,
  input: UpdateOrganizationInput,
  newFilenames: string[] = [],
) => {
  const newEvidenceUrls = newFilenames.map(
    (name) => `/uploads/organizations/${name}`,
  );

  const existing = await prisma.studentOrganization.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_urls: true,
    },
  });

  if (!existing) {
    await Promise.all(newEvidenceUrls.map((url) => deleteLocalFile(url)));
    throw new AppError("Organization not found", 404);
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

  const updated = await prisma.studentOrganization.update({
    where: { id },
    data: {
      ...(input.organization_name !== undefined ? { name: input.organization_name } : {}),
      ...(input.role !== undefined ? { position: input.role } : {}),
      ...(input.period !== undefined ? { membership_period: input.period } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      evidence_urls: finalEvidenceUrls,
    },
  });

  const removedUrls = existing.evidence_urls.filter((url) => removeSet.has(url));
  if (removedUrls.length > 0) {
    await Promise.all(removedUrls.map((url) => deleteLocalFile(url)));
  }

  return formatOrganization(updated);
};

const deleteOrganization = async (studentProfileId: string, id: string) => {
  const existing = await prisma.studentOrganization.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_urls: true,
    },
  });

  if (!existing) {
    throw new AppError("Organization not found", 404);
  }

  if (existing.student_profile_id !== studentProfileId) {
    throw new AppError("Forbidden", 403);
  }

  await prisma.studentOrganization.delete({ where: { id } });
  await Promise.all(existing.evidence_urls.map((url) => deleteLocalFile(url)));
};

export const organizationService = {
  listOrganizations,
  createOrganization,
  updateOrganization,
  deleteOrganization,
};