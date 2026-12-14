import { z } from "zod";

export const publicPortfolioQuerySchema = z.object({
  search: z.string().trim().optional(),
  major: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const publicPortfolioNimParamSchema = z.object({
  nim: z.string().trim().min(1, "NIM is required"),
});
