import {
  createOrganizationSchema,
  paginationQuerySchema,
  updateOrganizationSchema,
  uuidParamSchema,
} from "@aerofolio/shared";
import { Router } from "express";
import authorize from "../../middleware/authorize.middleware.js";
import requireAuth from "../../middleware/requireAuth.middleware.js";
import { createUploadMiddleware } from "../../middleware/upload.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import {
  createOrganization,
  deleteOrganization,
  listOrganizations,
  updateOrganization,
} from "./organization.controller.js";

const router = Router();
const uploadEvidence = createUploadMiddleware("organizations");

router.use(requireAuth, authorize("student"));

router.get("/", validate({ query: paginationQuerySchema }), listOrganizations);
router.post(
  "/",
  uploadEvidence.array("evidence", 5),
  validate({ body: createOrganizationSchema }),
  createOrganization,
);
router.patch(
  "/:id",
  validate({ params: uuidParamSchema }),
  uploadEvidence.array("evidence", 5),
  validate({ body: updateOrganizationSchema }),
  updateOrganization,
);
router.delete("/:id", validate({ params: uuidParamSchema }), deleteOrganization);

export const organization_router = router;