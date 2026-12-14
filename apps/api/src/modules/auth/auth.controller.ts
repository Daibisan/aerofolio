import type { LoginInput, RegisterInput } from "@aerofolio/shared";
import type { Request, Response } from "express";
import { authService } from "./auth.service.js";

export const register = async (req: Request, res: Response) => {
  const result = await authService.register(req.body as RegisterInput);

  res.status(201).json({
    success: true,
    data: result,
  });
};

export const login = async (req: Request, res: Response) => {
  const result = await authService.login(req.body as LoginInput);

  res.status(200).json({
    success: true,
    data: result,
  });
};
