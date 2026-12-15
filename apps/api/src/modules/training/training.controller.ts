import type {
  CreateTrainingInput,
  PaginationQuery,
  UpdateTrainingInput,
} from "@aerofolio/shared";
import type { Request, Response } from "express";
import AppError from "../../utils/appError.util.js";
import { trainingService } from "./training.service.js";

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

export const listTrainings = async (req: Request, res: Response) => {
  const query = res.locals.query as PaginationQuery;
  const result = await trainingService.listTrainings(
    getStudentProfileId(req),
    query,
  );

  res.status(200).json({
    success: true,
    data: result.data,
    meta: result.meta,
  });
};

export const createTraining = async (req: Request, res: Response) => {
  const data = await trainingService.createTraining(
    getStudentProfileId(req),
    req.body as CreateTrainingInput,
    getUploadedFilenames(req),
  );

  res.status(201).json({
    success: true,
    message: "Training created!",
    data,
  });
};

export const updateTraining = async (req: Request, res: Response) => {
  const data = await trainingService.updateTraining(
    getStudentProfileId(req),
    String(req.params.id),
    req.body as UpdateTrainingInput,
    getUploadedFilenames(req),
  );

  res.status(200).json({
    success: true,
    message: "Training updated!",
    data,
  });
};

export const deleteTraining = async (req: Request, res: Response) => {
  await trainingService.deleteTraining(
    getStudentProfileId(req),
    String(req.params.id),
  );

  res.status(200).json({
    success: true,
    message: "Training deleted!",
  });
};