import type { LoginInput, RegisterInput } from "@aerofolio/shared";
import bcrypt from "bcrypt";
import { createToken } from "../../lib/jwt.js";
import { prisma } from "../../lib/prisma.js";
import AppError from "../../utils/appError.util.js";

const register = async (input: RegisterInput) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });
  if (existingUser) {
    throw new AppError("Email or NIM already in use", 409);
  }

  const existingProfile = await prisma.studentProfile.findUnique({
    where: { nim: input.nim },
    select: { id: true },
  });
  if (existingProfile) {
    throw new AppError("Email or NIM already in use", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const { user, profile } = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        email: input.email,
        password_hash: passwordHash,
        role: "student",
      },
      select: {
        id: true,
        email: true,
        role: true,
      },
    });

    const createdProfile = await tx.studentProfile.create({
      data: {
        user_id: createdUser.id,
        full_name: input.full_name,
        nim: input.nim,
        major: input.major,
        portfolio_visibility: "private",
      },
      select: {
        id: true,
      },
    });

    return { user: createdUser, profile: createdProfile };
  });

  const token = createToken({
    userId: user.id,
    role: user.role,
    studentProfileId: profile.id,
  });

  return {
    token,
    user,
  };
};

const login = async (input: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      id: true,
      email: true,
      password_hash: true,
      role: true,
      student_profile: {
        select: { id: true },
      },
    },
  });

  if (!user) {
    throw new AppError("Invalid login credentials", 401);
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.password_hash);
  if (!isPasswordValid) {
    throw new AppError("Invalid login credentials", 401);
  }

  const token = createToken({
    userId: user.id,
    role: user.role,
    studentProfileId: user.student_profile?.id ?? null,
  });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  register,
  login,
};
