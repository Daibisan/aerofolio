import { z } from "zod";

export const createOrganizationSchema = z.object({
  organization_name: z.string().trim().min(1, "Organization name is required"),
  role: z.string().trim().min(1, "Role is required"),
  period: z.string().trim().min(1, "Period is required"),
  description: z.string().trim().nullable().optional(),
});

export const updateOrganizationSchema = createOrganizationSchema.partial();
