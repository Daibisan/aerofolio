import { updateStudentProfileSchema } from "@aerofolio/shared";
import { Router } from "express";
import authorize from "../../middleware/authorize.middleware.js";
import requireAuth from "../../middleware/requireAuth.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { getDashboard, getProfile, updateProfile } from "./student.controller.js";

const router = Router();

router.use(requireAuth, authorize("student"));

router.get("/me/dashboard", getDashboard);
router.get("/me", getProfile);
router.patch("/me", validate({ body: updateStudentProfileSchema }), updateProfile);

export const student_router = router;
