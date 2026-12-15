import { z } from "zod";
import { stringArrayFormFieldSchema } from "./achievement.schema.js";

export const createTrainingSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  organizer: z.string().trim().min(1, "Organizer is required"),
  year: z.coerce.number().int().min(1990).max(2100),
});

export const updateTrainingSchema = createTrainingSchema.partial().extend({
  remove_evidence_urls: stringArrayFormFieldSchema,
});