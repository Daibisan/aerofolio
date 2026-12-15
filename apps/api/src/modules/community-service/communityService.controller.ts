import type {
  CreateCommunityServiceInput,
  PaginationQuery,
  UpdateCommunityServiceInput,
} from "@aerofolio/shared";
import type { Request, Response } from "express";
import AppError from "../../utils/appError.util.js";
import { communityServiceService } from "./communityService.service.js";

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

export const listCommunityServices = async (req: Request, res: Response) => {
  const query = res.locals.query as PaginationQuery;
  const result = await communityServiceService.listCommunityServices(
    getStudentProfileId(req),
    query,
  );

  res.status(200).json({
    success: true,
    data: result.data,
    meta: result.meta,
  });
};

export const createCommunityService = async (req: Request, res: Response) => {
  const data = await communityServiceService.createCommunityService(
    getStudentProfileId(req),
    req.body as CreateCommunityServiceInput,
    getUploadedFilenames(req),
  );

  res.status(201).json({
    success: true,
    message: "Community service created!",
    data,
  });
};

export const updateCommunityService = async (req: Request, res: Response) => {
  const data = await communityServiceService.updateCommunityService(
    getStudentProfileId(req),
    String(req.params.id),
    req.body as UpdateCommunityServiceInput,
    getUploadedFilenames(req),
  );

  res.status(200).json({
    success: true,
    message: "Community service updated!",
    data,
  });
};

export const deleteCommunityService = async (req: Request, res: Response) => {
  await communityServiceService.deleteCommunityService(
    getStudentProfileId(req),
    String(req.params.id),
  );

  res.status(200).json({
    success: true,
    message: "Community service deleted!",
  });
};