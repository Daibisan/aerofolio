import {
  achievementQuerySchema,
  createAchievementSchema,
  updateAchievementSchema,
  uuidParamSchema,
} from "@aerofolio/shared";
import { Router } from "express";
import authorize from "../../middleware/authorize.middleware.js";
import requireAuth from "../../middleware/requireAuth.middleware.js";
import { createUploadMiddleware } from "../../middleware/upload.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import {
  createAchievement,
  deleteAchievement,
  listAchievements,
  updateAchievement,
} from "./achievement.controller.js";

const router = Router();
const uploadEvidence = createUploadMiddleware("achievements");

router.use(requireAuth, authorize("student"));

router.get("/", validate({ query: achievementQuerySchema }), listAchievements);
router.post(
  "/",
  uploadEvidence.array("evidence", 5),
  validate({ body: createAchievementSchema }),
  createAchievement,
);
router.patch(
  "/:id",
  validate({ params: uuidParamSchema }),
  uploadEvidence.array("evidence", 5),
  validate({ body: updateAchievementSchema }),
  updateAchievement,
);
router.delete("/:id", validate({ params: uuidParamSchema }), deleteAchievement);

export const achievement_router = router;