# AeroFolio Backend API (`apps/api`)

REST API for **AeroFolio** — Portofolio & Prestasi Digital Mahasiswa (Fakultas Sains dan Teknologi), built with Express 5, TypeScript (strict), Prisma ORM, PostgreSQL, and Zod validation via `@aerofolio/shared`.

## Implemented Features & Infrastructure

### 1. Shared Contract (`packages/shared` / `@aerofolio/shared`)
- Pure TypeScript + Zod v4+ schemas for consistent validation and typing across `apps/api` and `apps/web`.
- Common domain enums (`userRoleSchema`, `portfolioVisibilitySchema`, `achievementCategorySchema`, `verificationStatusSchema`, `uploadFolderSchema`).
- Common request/response schemas (`uuidParamSchema`, `paginationQuerySchema`, `searchPaginationQuerySchema`, `paginationMetaSchema`, `errorResponseSchema`, `validationErrorResponseSchema`, `fieldErrorDetailSchema`) and `ApiResponse<T>` / `PaginatedApiResponse<T>` interfaces.

### 2. Database & Prisma (`prisma/schema.prisma`, `docker-compose.yml`)
- Dockerized PostgreSQL 16 (`aerofolio-postgres` on port `5433`).
- Full Prisma schema mapped from `docs/erd.dbml`: `users`, `student_profiles`, `student_achievements`, `student_organizations`, `student_trainings` (`activity_period String`), and `student_community_services` (`event_date String`), complete with PostgreSQL `String[]` array columns (`evidence_urls`) for multi-file attachments.
- Admin account seeder (`prisma/seed.ts`) via `pnpm --filter api db:seed`.

### 3. Express App, Middlewares & Utilities (`src/`)
- **Environment Config (`src/config/env.ts`)**: Zod-validated environment configuration supporting `development`, `test`, and `production`.
- **Security & Core (`src/app.ts`)**: `helmet` (cross-origin resource policy enabled for `/uploads`), `cors`, `express.json()`, `morgan` (dev), and Swagger UI (`/api-docs` serving `docs/openapi.yml` in non-production).
- **Local File Storage (`src/middleware/upload.middleware.ts`, `src/utils/file.util.ts`)**: `multer` disk storage writing UUID filenames to `uploads/{folder}/` (supporting single avatar uploads and multi-file evidence arrays up to 5 files), public `/uploads` static serving before auth middlewares, and `deleteLocalFile()` cleanup helper.
- **Auth & Validation Middlewares**: `requireAuth`, `authorize(...roles)`, `validate({ body, params, query })` (with automatic uploaded file cleanup on validation failure), `catchAll`, and `globalErrorHandler` (mapping `ZodError`, `AppError`, `MulterError` including file count/size limits, and Prisma `P2002`/`P2025`).
- **Health Check (`GET /health`)**: Reports server uptime, timestamp, and PostgreSQL connection status & latency.

### 4. Implemented API Endpoints
- **Static Assets (`GET /uploads/:folder/:filename`)**: Serves public uploaded files from local storage before auth middlewares, returning `404` JSON when not found.
- **Auth (`POST /api/auth/register`, `POST /api/auth/login`)**: Atomic student registration (`users` + `student_profiles` in `prisma.$transaction`) with `409` duplicate email/NIM handling, and JWT login for students and admins.
- **Public Portfolio (`GET /api/portfolios`, `GET /api/portfolios/:nim`)**: Paginated public portfolio explorer (`search`, `major`) and detail view with `contact_email` fallback (`personal_email ?? users.email`), `verified`-only achievements, and full activity histories (`period`, `activity_period`, `event_date`).
- **Student Dashboard & Profile (`GET /api/students/me/dashboard`, `GET /api/students/me`, `PATCH /api/students/me`, `PATCH /api/students/me/avatar`, `DELETE /api/students/me/avatar`)**: Student-only aggregated dashboard stats + 5 recent submissions, profile retrieval, partial biodata update with public visibility guard (`bio` required; auto-reverts to `private` when `bio` is cleared), local avatar upload (`JPG/PNG <= 2MB`) with old file cleanup, and avatar deletion from disk (`avatar_url` set to `null`).
- **Student Portfolio Items CRUD (`/api/students/me/achievements`, `/api/students/me/organizations`, `/api/students/me/trainings`, `/api/students/me/community-services`)**: Full `GET`/`POST`/`PATCH`/`DELETE` with ownership checks (`403`), string date-range period fields (`period` for organizations, `activity_period` for trainings, `event_date` for community services), multi-file evidence upload (`evidence_urls`, max 5 files per item; required for achievements, optional for other modules), partial file removal via `remove_evidence_urls` on `PATCH`, achievement resubmit-to-`pending` on `PATCH`, and automatic local file cleanup on removal/delete.
- **Admin Dashboard & Verification (`GET /api/admin/dashboard`, `GET /api/admin/achievements`, `PATCH /api/admin/achievements/:id/verify`, `PATCH /api/admin/achievements/:id/reject`)**: Admin-only aggregated analytics (summary metrics, category distribution, annual trend, top majors), paginated verification queue filtering (`status`, `category`, `major`), achievement approval (`pending` $\rightarrow$ `verified`), and rejection with mandatory `rejection_reason`.

### 5. Multi-File Evidence & Storage Management
- **Multi-File Portfolio Attachments (`evidence_urls`)**: Evidence storage across `student_achievements`, `student_organizations`, `student_trainings`, and `student_community_services` uses PostgreSQL array columns (`String[]`) allowing up to 5 files per record via `multer.array("evidence", 5)`.
- **Selective Removal & Automatic Cleanup**: During `PATCH` updates, students can selectively delete existing files via `remove_evidence_urls` while keeping remaining files and appending new uploads. If schema validation fails, any newly uploaded files are automatically rolled back and removed from disk.

### 6. Automated Testing (`tests/`)
- Vitest + Supertest integration test suite (`vitest.config.ts`, `tests/setup.ts`, `tests/test.util.ts`, `tests/test.config.ts`) covering all 30 endpoints across 47 test cases (happy paths `200`/`201` and edge cases `400`/`401`/`403`/`404`/`409`), including multi-file upload, partial removal, and disk cleanup assertions:
  - Infrastructure, Health & Static Uploads (`health.test.ts`, `uploads.test.ts`)
  - Auth & Public Portfolios (`auth.test.ts`, `portfolio.test.ts`)
  - Student Dashboard, Profile & Avatar (`student-dashboard.test.ts`, `student-profile.test.ts`, `student-avatar.test.ts`)
  - Student Portfolio Items CRUD (`achievement.test.ts`, `organization.test.ts`, `training.test.ts`, `community-service.test.ts`)
  - Admin Dashboard & Achievement Verification (`admin.test.ts`)

## Quick Commands

```bash
# Start PostgreSQL
docker compose -f apps/api/docker-compose.yml up -d

# Push schema & seed admin
pnpm --filter api db:push
pnpm --filter api db:seed

# Run development server
pnpm --filter api dev

# Typecheck, build & test
pnpm --filter api typecheck
pnpm --filter api build
pnpm --filter api test

# Check & Delete orphan files in /uploads
pnpm --filter uploads:check
pnpm --filter uploads:clean