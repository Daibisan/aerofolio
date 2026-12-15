import { z } from "zod";
import {
  achievementCategorySchema,
  verificationStatusSchema,
} from "./common.schema.js";

// Helper untuk parsing field multipart/form-data yang bisa berupa string tunggal, JSON array string, atau array
export const stringArrayFormFieldSchema = z.preprocess((val) => {
  if (val === undefined || val === null || val === "") return undefined;
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (trimmed.startsWith("[")) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return [trimmed];
      }
    }
    return [trimmed];
  }
  return val;
}, z.array(z.string().min(1)).optional());

export const achievementQuerySchema = z.object({
  status: verificationStatusSchema.optional(),
  category: achievementCategorySchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const createAchievementSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  category: achievementCategorySchema,
  level: z.string().trim().min(1, "Level is required"),
  organizer: z.string().trim().min(1, "Organizer is required"),
  year: z.coerce.number().int().min(1990).max(2100),
  rank_obtained: z.string().trim().min(1).default("Participant"),
});

export const updateAchievementSchema = createAchievementSchema.partial().extend({
  remove_evidence_urls: stringArrayFormFieldSchema,
});