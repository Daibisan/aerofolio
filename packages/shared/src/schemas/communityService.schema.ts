import { z } from "zod";

export const createCommunityServiceSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  year: z.coerce.number().int().min(1990).max(2100),
  description: z.string().trim().nullable().optional(),
});

export const updateCommunityServiceSchema = createCommunityServiceSchema.partial();
