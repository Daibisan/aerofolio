import bcrypt from "bcrypt";
import { afterAll, beforeAll, beforeEach } from "vitest";
import { env } from "../src/config/env.js";
import { prisma } from "../src/lib/prisma.js";
import { ADMIN_ID } from "./test.config.js";

beforeAll(async () => {
  const passwordHash = await bcrypt.hash(env.ADMIN.pw, 1);

  await prisma.user.upsert({
    where: { email: env.ADMIN.email },
    update: {
      id: ADMIN_ID,
      password_hash: passwordHash,
      role: "admin",
    },
    create: {
      id: ADMIN_ID,
      email: env.ADMIN.email,
      password_hash: passwordHash,
      role: "admin",
    },
  });
});

beforeEach(async () => {
  await prisma.studentAchievement.deleteMany();
  await prisma.studentOrganization.deleteMany();
  await prisma.studentTraining.deleteMany();
  await prisma.studentCommunityService.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.user.deleteMany({
    where: { role: { not: "admin" } },
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});
