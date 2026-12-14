import type { UserRole } from "@aerofolio/shared";
import type { RequestHandler } from "express";
import AppError from "../utils/appError.util.js";

const authorize = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError("Forbidden", 403);
    }

    next();
  };
};

export default authorize;
