import { updateStudentProfileSchema } from "@aerofolio/shared";
import { Router } from "express";
import authorize from "../../middleware/authorize.middleware.js";
import requireAuth from "../../middleware/requireAuth.middleware.js";
import { createUploadMiddleware } from "../../middleware/upload.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import {
    deleteAvatar,
  getDashboard,
  getProfile,
  updateAvatar,
  updateProfile,
} from "./student.controller.js";

const router = Router();
const avatarUpload = createUploadMiddleware("avatars", {
  allowedMimeTypes: ["image/jpeg", "image/png"],
  maxSizeMb: 2,
});

router.use(requireAuth, authorize("student"));

router.get("/me/dashboard", getDashboard);
router.get("/me", getProfile);
router.patch("/me", validate({ body: updateStudentProfileSchema }), updateProfile);
router.patch("/me/avatar", avatarUpload.single("avatar"), updateAvatar);
router.delete("/me/avatar", deleteAvatar);

export const student_router = router;
