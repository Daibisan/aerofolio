import { z } from "zod";
import { stringArrayFormFieldSchema } from "./achievement.schema.js";

export const createOrganizationSchema = z.object({
  organization_name: z.string().trim().min(1, "Organization name is required"),
  role: z.string().trim().min(1, "Role is required"),
  period: z.string().trim().min(1, "Period is required"),
  description: z.string().trim().nullable().optional(),
});

export const updateOrganizationSchema = createOrganizationSchema.partial().extend({
  remove_evidence_urls: stringArrayFormFieldSchema,
});