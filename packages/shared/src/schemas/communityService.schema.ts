import { z } from "zod";
import { stringArrayFormFieldSchema } from "./achievement.schema.js";

export const createCommunityServiceSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  event_date: z.string().trim().min(1, "Event date is required"),
  description: z.string().trim().nullable().optional(),
});

export const updateCommunityServiceSchema = createCommunityServiceSchema.partial().extend({
  remove_evidence_urls: stringArrayFormFieldSchema,
});