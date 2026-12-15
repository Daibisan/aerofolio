import type {
  CreateOrganizationInput,
  PaginationQuery,
  UpdateOrganizationInput,
} from "@aerofolio/shared";
import type { Request, Response } from "express";
import AppError from "../../utils/appError.util.js";
import { organizationService } from "./organization.service.js";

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

export const listOrganizations = async (req: Request, res: Response) => {
  const query = res.locals.query as PaginationQuery;
  const result = await organizationService.listOrganizations(
    getStudentProfileId(req),
    query,
  );

  res.status(200).json({
    success: true,
    data: result.data,
    meta: result.meta,
  });
};

export const createOrganization = async (req: Request, res: Response) => {
  const data = await organizationService.createOrganization(
    getStudentProfileId(req),
    req.body as CreateOrganizationInput,
    getUploadedFilenames(req),
  );

  res.status(201).json({
    success: true,
    message: "Organization created!",
    data,
  });
};

export const updateOrganization = async (req: Request, res: Response) => {
  const data = await organizationService.updateOrganization(
    getStudentProfileId(req),
    String(req.params.id),
    req.body as UpdateOrganizationInput,
    getUploadedFilenames(req),
  );

  res.status(200).json({
    success: true,
    message: "Organization updated!",
    data,
  });
};

export const deleteOrganization = async (req: Request, res: Response) => {
  await organizationService.deleteOrganization(
    getStudentProfileId(req),
    String(req.params.id),
  );

  res.status(200).json({
    success: true,
    message: "Organization deleted!",
  });
};