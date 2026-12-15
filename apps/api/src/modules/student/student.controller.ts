import type { UpdateStudentProfileInput } from "@aerofolio/shared";
import type { Request, Response } from "express";
import AppError from "../../utils/appError.util.js";
import { studentService } from "./student.service.js";

const getStudentProfileId = (req: Request): string => {
  const studentProfileId = req.user?.studentProfileId;
  if (!studentProfileId) {
    throw new AppError("Forbidden", 403);
  }
  return studentProfileId;
};

export const getDashboard = async (req: Request, res: Response) => {
  const data = await studentService.getDashboard(getStudentProfileId(req));

  res.status(200).json({
    success: true,
    data,
  });
};

export const getProfile = async (req: Request, res: Response) => {
  const data = await studentService.getProfile(getStudentProfileId(req));

  res.status(200).json({
    success: true,
    data,
  });
};

export const updateProfile = async (req: Request, res: Response) => {
  const data = await studentService.updateProfile(
    getStudentProfileId(req),
    req.body as UpdateStudentProfileInput,
  );

  res.status(200).json({
    success: true,
    message: "Profile updated!",
    data,
  });
};

export const updateAvatar = async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError("Validation Error", 400, [
      {
        field: "avatar",
        message: "Only JPG/PNG files under 2MB are allowed",
      },
    ]);
  }

  const data = await studentService.updateAvatar(
    getStudentProfileId(req),
    req.file.filename,
  );

  res.status(200).json({
    success: true,
    message: "Avatar updated!",
    data,
  });
};

export const deleteAvatar = async (req: Request, res: Response) => {
  const data = await studentService.deleteAvatar(getStudentProfileId(req));

  res.status(200).json({
    success: true,
    message: "Avatar deleted!",
    data,
  });
};
