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
  evidence_url: string | null;
  created_at: Date;
  updated_at: Date;
}) => ({
  id: item.id,
  organization_name: item.name,
  role: item.position,
  period: item.membership_period,
  description: item.description,
  evidence_url: item.evidence_url,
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
  filename?: string,
) => {
  const evidenceUrl = filename ? `/uploads/organizations/${filename}` : null;

  const created = await prisma.studentOrganization.create({
    data: {
      student_profile_id: studentProfileId,
      name: input.organization_name,
      position: input.role,
      membership_period: input.period,
      description: input.description ?? null,
      evidence_url: evidenceUrl,
    },
  });

  return formatOrganization(created);
};

const updateOrganization = async (
  studentProfileId: string,
  id: string,
  input: UpdateOrganizationInput,
  filename?: string,
) => {
  const newEvidenceUrl = filename ? `/uploads/organizations/${filename}` : undefined;

  const existing = await prisma.studentOrganization.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_url: true,
    },
  });

  if (!existing) {
    if (newEvidenceUrl) await deleteLocalFile(newEvidenceUrl);
    throw new AppError("Organization not found", 404);
  }

  if (existing.student_profile_id !== studentProfileId) {
    if (newEvidenceUrl) await deleteLocalFile(newEvidenceUrl);
    throw new AppError("Forbidden", 403);
  }

  const updated = await prisma.studentOrganization.update({
    where: { id },
    data: {
      ...(input.organization_name !== undefined ? { name: input.organization_name } : {}),
      ...(input.role !== undefined ? { position: input.role } : {}),
      ...(input.period !== undefined ? { membership_period: input.period } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(newEvidenceUrl !== undefined ? { evidence_url: newEvidenceUrl } : {}),
    },
  });

  if (newEvidenceUrl && existing.evidence_url) {
    await deleteLocalFile(existing.evidence_url);
  }

  return formatOrganization(updated);
};

const deleteOrganization = async (studentProfileId: string, id: string) => {
  const existing = await prisma.studentOrganization.findUnique({
    where: { id },
    select: {
      id: true,
      student_profile_id: true,
      evidence_url: true,
    },
  });

  if (!existing) {
    throw new AppError("Organization not found", 404);
  }

  if (existing.student_profile_id !== studentProfileId) {
    throw new AppError("Forbidden", 403);
  }

  await prisma.studentOrganization.delete({ where: { id } });
  await deleteLocalFile(existing.evidence_url);
};

export const organizationService = {
  listOrganizations,
  createOrganization,
  updateOrganization,
  deleteOrganization,
};
