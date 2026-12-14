import { loginSchema, registerSchema } from "@aerofolio/shared";
import { Router } from "express";
import { validate } from "../../middleware/validate.middleware.js";
import { login, register } from "./auth.controller.js";

const router = Router();

router.post("/register", validate({ body: registerSchema }), register);
router.post("/login", validate({ body: loginSchema }), login);

export const auth_router = router;
