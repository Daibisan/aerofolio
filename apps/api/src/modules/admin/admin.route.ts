import {
  adminAchievementsQuerySchema,
  rejectAchievementSchema,
  uuidParamSchema,
} from "@aerofolio/shared";
import { Router } from "express";
import authorize from "../../middleware/authorize.middleware.js";
import requireAuth from "../../middleware/requireAuth.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import {
  getAdminDashboard,
  listAdminAchievements,
  rejectAchievement,
  verifyAchievement,
} from "./admin.controller.js";

const router = Router();

router.use(requireAuth, authorize("admin"));

router.get("/dashboard", getAdminDashboard);
router.get(
  "/achievements",
  validate({ query: adminAchievementsQuerySchema }),
  listAdminAchievements,
);
router.patch(
  "/achievements/:id/verify",
  validate({ params: uuidParamSchema }),
  verifyAchievement,
);
router.patch(
  "/achievements/:id/reject",
  validate({ params: uuidParamSchema, body: rejectAchievementSchema }),
  rejectAchievement,
);

export const admin_router = router;