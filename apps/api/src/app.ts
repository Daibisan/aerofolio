import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import { env } from "./config/env.js";
import { catchAll } from "./middleware/catchAll.middleware.js";
import { globalErrorHandler } from "./middleware/globalErrorHandler.middleware.js";
import { achievement_router } from "./modules/achievement/achievement.route.js";
import { auth_router } from "./modules/auth/auth.route.js";
import { community_service_router } from "./modules/community-service/communityService.route.js";
import { health_router } from "./modules/health/health.route.js";
import { organization_router } from "./modules/organization/organization.route.js";
import { portfolio_router } from "./modules/portfolio/portfolio.route.js";
import { student_router } from "./modules/student/student.route.js";
import { training_router } from "./modules/training/training.route.js";
import { admin_router } from "./modules/admin/admin.route.js";

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json());

// Expose local uploaded assets before auth middlewares
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));
app.use("/uploads", (_req, res) => {
  res.status(404).json({
    success: false,
    error: "File not found",
  });
});

if (env.NODE_ENV !== "production") {
  if (env.NODE_ENV === "development") {
    app.use(morgan("dev"));
  }

  const swaggerDocument = YAML.load(path.resolve(process.cwd(), "docs/openapi.yml"));
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}

// Health check
app.use("/health", health_router);

// Feature routes
app.use("/api/auth", auth_router);
app.use("/api/portfolios", portfolio_router);
app.use("/api/students/me/achievements", achievement_router);
app.use("/api/students/me/organizations", organization_router);
app.use("/api/students/me/trainings", training_router);
app.use("/api/students/me/community-services", community_service_router);
app.use("/api/admin", admin_router);
app.use("/api/students", student_router);

// 404 & Global Error Handler
app.use(catchAll);
app.use(globalErrorHandler);

export default app;
