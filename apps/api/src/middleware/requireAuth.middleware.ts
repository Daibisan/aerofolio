import type { RequestHandler } from "express";
import { env } from "../config/env.js";
import { verifyToken } from "../lib/jwt.js";
import { prisma } from "../lib/prisma.js";
import AppError from "../utils/appError.util.js";

const requireAuth: RequestHandler = async (req, _res, next) => {
  const { authorization } = req.headers;
  if (!authorization || !authorization.startsWith("Bearer ")) {
    throw new AppError("Unauthorized", 401);
  }

  try {
    const token = authorization.split(" ")[1];
    if (!token) {
      throw new AppError("Unauthorized", 401);
    }

    const decoded = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        role: true,
        student_profile: {
          select: { id: true },
        },
      },
    });

    if (!user) {
      return next(new AppError("Unauthorized", 401));
    }

    req.user = {
      userId: user.id,
      role: user.role,
      studentProfileId: user.student_profile?.id ?? null,
    };

    next();
  } catch (error) {
    if (env.NODE_ENV === "development" && error instanceof Error) {
      console.log(error.message);
    }

    throw new AppError("Unauthorized", 401);
  }
};

export default requireAuth;
