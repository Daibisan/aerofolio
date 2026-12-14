import {
  publicPortfolioNimParamSchema,
  publicPortfolioQuerySchema,
} from "@aerofolio/shared";
import { Router } from "express";
import { validate } from "../../middleware/validate.middleware.js";
import {
  getPublicPortfolioByNim,
  listPublicPortfolios,
} from "./portfolio.controller.js";

const router = Router();

router.get(
  "/",
  validate({ query: publicPortfolioQuerySchema }),
  listPublicPortfolios,
);
router.get(
  "/:nim",
  validate({ params: publicPortfolioNimParamSchema }),
  getPublicPortfolioByNim,
);

export const portfolio_router = router;
