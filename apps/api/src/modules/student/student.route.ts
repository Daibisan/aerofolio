import { Router } from "express";
import authorize from "../../middleware/authorize.middleware.js";
import requireAuth from "../../middleware/requireAuth.middleware.js";
import { getDashboard } from "./student.controller.js";

const router = Router();

router.use(requireAuth, authorize("student"));

router.get("/me/dashboard", getDashboard);

export const student_router = router;
