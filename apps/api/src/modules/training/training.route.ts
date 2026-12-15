import {
  createTrainingSchema,
  paginationQuerySchema,
  updateTrainingSchema,
  uuidParamSchema,
} from "@aerofolio/shared";
import { Router } from "express";
import authorize from "../../middleware/authorize.middleware.js";
import requireAuth from "../../middleware/requireAuth.middleware.js";
import { createUploadMiddleware } from "../../middleware/upload.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import {
  createTraining,
  deleteTraining,
  listTrainings,
  updateTraining,
} from "./training.controller.js";

const router = Router();
const uploadEvidence = createUploadMiddleware("trainings");

router.use(requireAuth, authorize("student"));

router.get("/", validate({ query: paginationQuerySchema }), listTrainings);
router.post(
  "/",
  uploadEvidence.array("evidence", 5),
  validate({ body: createTrainingSchema }),
  createTraining,
);
router.patch(
  "/:id",
  validate({ params: uuidParamSchema }),
  uploadEvidence.array("evidence", 5),
  validate({ body: updateTrainingSchema }),
  updateTraining,
);
router.delete("/:id", validate({ params: uuidParamSchema }), deleteTraining);

export const training_router = router;