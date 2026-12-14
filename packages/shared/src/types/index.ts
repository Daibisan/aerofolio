import type { z } from "zod";
import type {
  achievementQuerySchema,
  createAchievementSchema,
  updateAchievementSchema,
} from "../schemas/achievement.schema.js";
import type { loginSchema, registerSchema } from "../schemas/auth.schema.js";
import type {
  createCommunityServiceSchema,
  updateCommunityServiceSchema,
} from "../schemas/communityService.schema.js";
import type {
  createOrganizationSchema,
  updateOrganizationSchema,
} from "../schemas/organization.schema.js";
import type {
  publicPortfolioNimParamSchema,
  publicPortfolioQuerySchema,
} from "../schemas/portfolio.schema.js";
import type { updateStudentProfileSchema } from "../schemas/student.schema.js";
import type {
  createTrainingSchema,
  updateTrainingSchema,
} from "../schemas/training.schema.js";
import type {
  adminAchievementsQuerySchema,
  rejectAchievementSchema,
} from "../schemas/admin.schema.js";
import type {
  achievementCategorySchema,
  errorResponseSchema,
  fieldErrorDetailSchema,
  paginationMetaSchema,
  paginationQuerySchema,
  portfolioVisibilitySchema,
  searchPaginationQuerySchema,
  uploadFolderSchema,
  userRoleSchema,
  uuidParamSchema,
  validationErrorResponseSchema,
} from "../schemas/common.schema.js";

export type UserRole = z.infer<typeof userRoleSchema>;
export type PortfolioVisibility = z.infer<typeof portfolioVisibilitySchema>;
export type AchievementCategory = z.infer<typeof achievementCategorySchema>;
export type VerificationStatus = z.infer<
  typeof import("../schemas/common.schema.js").verificationStatusSchema
>;
export type UploadFolder = z.infer<typeof uploadFolderSchema>;

export type UuidParam = z.infer<typeof uuidParamSchema>;
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
export type SearchPaginationQuery = z.infer<typeof searchPaginationQuerySchema>;

export type FieldErrorDetail = z.infer<typeof fieldErrorDetailSchema>;
export type PaginationMeta = z.infer<typeof paginationMetaSchema>;
export type ErrorResponse = z.infer<typeof errorResponseSchema>;
export type ValidationErrorResponse = z.infer<typeof validationErrorResponseSchema>;

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type PublicPortfolioQuery = z.infer<typeof publicPortfolioQuerySchema>;
export type PublicPortfolioNimParam = z.infer<typeof publicPortfolioNimParamSchema>;
export type UpdateStudentProfileInput = z.infer<typeof updateStudentProfileSchema>;
export type AchievementQuery = z.infer<typeof achievementQuerySchema>;
export type CreateAchievementInput = z.infer<typeof createAchievementSchema>;
export type UpdateAchievementInput = z.infer<typeof updateAchievementSchema>;
export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type CreateTrainingInput = z.infer<typeof createTrainingSchema>;
export type UpdateTrainingInput = z.infer<typeof updateTrainingSchema>;
export type CreateCommunityServiceInput = z.infer<typeof createCommunityServiceSchema>;
export type UpdateCommunityServiceInput = z.infer<typeof updateCommunityServiceSchema>;
export type AdminAchievementsQuery = z.infer<typeof adminAchievementsQuerySchema>;
export type RejectAchievementInput = z.infer<typeof rejectAchievementSchema>;

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: FieldErrorDetail[];
}

export interface PaginatedApiResponse<T = unknown> extends ApiResponse<T[]> {
  meta: PaginationMeta;
}
