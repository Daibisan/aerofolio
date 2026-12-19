import type {
  AdminAchievementsQuery,
  RejectAchievementInput,
} from "@aerofolio/shared";
import type { Request, Response } from "express";
import { portfolioService } from "../portfolio/portfolio.service.js";
import { adminService } from "./admin.service.js";

export const getAdminDashboard = async (_req: Request, res: Response) => {
  const data = await adminService.getDashboardStats();

  res.status(200).json({
    success: true,
    data,
  });
};

export const listAdminAchievements = async (_req: Request, res: Response) => {
  const query = res.locals.query as AdminAchievementsQuery;
  const result = await adminService.listAchievements(query);

  res.status(200).json({
    success: true,
    data: result.data,
    meta: result.meta,
  });
};

export const getAdminPortfolioByNim = async (req: Request, res: Response) => {
  const data = await portfolioService.getAdminPortfolioByNim(
    String(req.params.nim),
  );

  res.status(200).json({
    success: true,
    data,
  });
};

export const verifyAchievement = async (req: Request, res: Response) => {
  const data = await adminService.verifyAchievement(String(req.params.id));

  res.status(200).json({
    success: true,
    message: "Achievement verified!",
    data,
  });
};

export const rejectAchievement = async (req: Request, res: Response) => {
  const data = await adminService.rejectAchievement(
    String(req.params.id),
    req.body as RejectAchievementInput,
  );

  res.status(200).json({
    success: true,
    message: "Achievement rejected!",
    data,
  });
};