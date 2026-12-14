import { z } from "zod";
import { portfolioVisibilitySchema } from "./common.schema.js";

export const updateStudentProfileSchema = z.object({
  full_name: z.string().trim().min(1, "Full name cannot be empty").optional(),
  major: z.string().trim().min(1, "Major cannot be empty").optional(),
  personal_email: z
    .email("Invalid personal email")
    .trim()
    .toLowerCase()
    .nullable()
    .optional(),
  bio: z.string().trim().nullable().optional(),
  portfolio_visibility: portfolioVisibilitySchema.optional(),
});
