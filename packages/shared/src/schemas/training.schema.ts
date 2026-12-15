import { z } from "zod";
import { stringArrayFormFieldSchema } from "./achievement.schema.js";

export const createTrainingSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  organizer: z.string().trim().min(1, "Organizer is required"),
  activity_period: z.string().trim().min(1, "Activity period is required"),
});

export const updateTrainingSchema = createTrainingSchema.partial().extend({
  remove_evidence_urls: stringArrayFormFieldSchema,
});