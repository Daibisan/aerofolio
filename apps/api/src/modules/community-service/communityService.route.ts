import {
  createCommunityServiceSchema,
  paginationQuerySchema,
  updateCommunityServiceSchema,
  uuidParamSchema,
} from "@aerofolio/shared";
import { Router } from "express";
import authorize from "../../middleware/authorize.middleware.js";
import requireAuth from "../../middleware/requireAuth.middleware.js";
import { createUploadMiddleware } from "../../middleware/upload.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import {
  createCommunityService,
  deleteCommunityService,
  listCommunityServices,
  updateCommunityService,
} from "./communityService.controller.js";

const router = Router();
const uploadEvidence = createUploadMiddleware("community-services");

router.use(requireAuth, authorize("student"));

router.get("/", validate({ query: paginationQuerySchema }), listCommunityServices);
router.post(
  "/",
  uploadEvidence.array("evidence", 5),
  validate({ body: createCommunityServiceSchema }),
  createCommunityService,
);
router.patch(
  "/:id",
  validate({ params: uuidParamSchema }),
  uploadEvidence.array("evidence", 5),
  validate({ body: updateCommunityServiceSchema }),
  updateCommunityService,
);
router.delete(
  "/:id",
  validate({ params: uuidParamSchema }),
  deleteCommunityService,
);

export const community_service_router = router;