import { z } from "zod";

// ============================================================================
// Domain Enums (aligned with apps/api/docs/erd.dbml & openapi.yml)
// ============================================================================

export const userRoleSchema = z.enum(["student", "admin"]);
export const portfolioVisibilitySchema = z.enum(["public", "private"]);
export const achievementCategorySchema = z.enum(["academic", "non_academic"]);
export const verificationStatusSchema = z.enum(["pending", "verified", "rejected"]);
export const uploadFolderSchema = z.enum([
  "avatars",
  "achievements",
  "organizations",
  "trainings",
  "community-services",
]);

// ============================================================================
// Common Request Schemas
// ============================================================================

export const uuidParamSchema = z.object({
  id: z.uuid("Invalid UUID format"),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const searchPaginationQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().optional(),
});

// ============================================================================
// Common Response & Error Schemas
// ============================================================================

export const fieldErrorDetailSchema = z.object({
  field: z.string(),
  message: z.string(),
});

export const paginationMetaSchema = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total_items: z.number().int(),
  total_pages: z.number().int(),
});

export const errorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
});

export const validationErrorResponseSchema = z.object({
  success: z.literal(false),
  message: z.string(),
  errors: z.array(fieldErrorDetailSchema),
});
