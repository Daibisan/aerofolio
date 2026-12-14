import { z } from "zod";
import {
  achievementCategorySchema,
  verificationStatusSchema,
} from "./common.schema.js";

export const adminAchievementsQuerySchema = z.object({
  status: verificationStatusSchema.default("pending"),
  category: achievementCategorySchema.optional(),
  major: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const rejectAchievementSchema = z.object({
  rejection_reason: z
    .string({ error: "Rejection reason is required" })
    .trim()
    .min(5, "Rejection reason must be at least 5 characters"),
});