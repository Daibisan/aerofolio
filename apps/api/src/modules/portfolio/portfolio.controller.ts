import type { PublicPortfolioQuery } from "@aerofolio/shared";
import type { Request, Response } from "express";
import { portfolioService } from "./portfolio.service.js";

export const listPublicPortfolios = async (_req: Request, res: Response) => {
  const query = res.locals.query as PublicPortfolioQuery;
  const result = await portfolioService.listPublicPortfolios(query);

  res.status(200).json({
    success: true,
    data: result.data,
    meta: result.meta,
  });
};

export const getPublicPortfolioByNim = async (req: Request, res: Response) => {
  const nim = String(req.params.nim);
  const data = await portfolioService.getPublicPortfolioByNim(nim);

  res.status(200).json({
    success: true,
    data,
  });
};
