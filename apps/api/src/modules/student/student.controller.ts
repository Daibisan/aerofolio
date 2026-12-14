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
