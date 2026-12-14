import { z } from "zod";

export const registerSchema = z.object({
  email: z.email("Must use a valid campus email address").trim().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  full_name: z.string().trim().min(1, "Full name is required"),
  nim: z.string().trim().min(5, "NIM must be at least 5 characters"),
  major: z.string().trim().min(1, "Major is required"),
});

export const loginSchema = z.object({
  email: z.email("Email is not valid").trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});
