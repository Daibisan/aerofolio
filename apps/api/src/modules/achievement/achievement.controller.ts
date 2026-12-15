import type {
  AchievementQuery,
  CreateAchievementInput,
  UpdateAchievementInput,
} from "@aerofolio/shared";
import type { Request, Response } from "express";
import AppError from "../../utils/appError.util.js";
import { achievementService } from "./achievement.service.js";

const getStudentProfileId = (req: Request): string => {
  const studentProfileId = req.user?.studentProfileId;
  if (!studentProfileId) {
    throw new AppError("Forbidden", 403);
  }
  return studentProfileId;
};

const getUploadedFilenames = (req: Request): string[] => {
  if (!Array.isArray(req.files)) return [];
  return req.files.map((file) => file.filename);
};

export const listAchievements = async (req: Request, res: Response) => {
  const query = res.locals.query as AchievementQuery;
  const result = await achievementService.listAchievements(
    getStudentProfileId(req),
    query,
  );

  res.status(200).json({
    success: true,
    data: result.data,
    meta: result.meta,
  });
};

export const createAchievement = async (req: Request, res: Response) => {
  const filenames = getUploadedFilenames(req);

  if (filenames.length === 0) {
    throw new AppError("Validation Error", 400, [
      { field: "evidence", message: "At least 1 evidence file is required" },
    ]);
  }

  const data = await achievementService.createAchievement(
    getStudentProfileId(req),
    req.body as CreateAchievementInput,
    filenames,
  );

  res.status(201).json({
    success: true,
    message: "Achievement created!",
    data,
  });
};

export const updateAchievement = async (req: Request, res: Response) => {
  const filenames = getUploadedFilenames(req);

  const data = await achievementService.updateAchievement(
    getStudentProfileId(req),
    String(req.params.id),
    req.body as UpdateAchievementInput,
    filenames,
  );

  res.status(200).json({
    success: true,
    message: "Achievement updated!",
    data,
  });
};

export const deleteAchievement = async (req: Request, res: Response) => {
  await achievementService.deleteAchievement(
    getStudentProfileId(req),
    String(req.params.id),
  );

  res.status(200).json({
    success: true,
    message: "Achievement deleted!",
  });
};