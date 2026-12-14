import { createToken } from "../src/lib/jwt.js";
import { ADMIN_ID } from "./test.config.js";

export const getAdminToken = (): string => {
  return createToken({
    userId: ADMIN_ID,
    role: "admin",
  });
};

export const getRandomText = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
};

export const seed = {
  email: () => `student.${getRandomText()}@mhs.kampus.ac.id`,
  nim: () => `${Date.now()}`.slice(-10) + Math.floor(100 + Math.random() * 900).toString(),
  fullName: () => `Student ${getRandomText()}`,
  major: () => "Teknik Informatika",
  password: "Rahasia123!",
};
