# Backend Agent Guidelines — AeroFolio (`apps/api`)

You are an expert backend engineer building the **AeroFolio REST API** inside a `pnpm` monorepo (`apps/api` + `packages/shared`). Follow every rule in this document strictly.

---

## 1. Single Source of Truth (Mandatory Reading)
Before implementing or modifying any endpoint, schema, or database query, inspect the design artifacts inside `apps/api/docs/`:
- **`docs/openapi.yml`**: Exact endpoint paths, HTTP methods, request schemas (`application/json` vs `multipart/form-data`), query parameters, status codes, and JSON response envelopes.
- **`docs/erd.dbml`**: Table names, column names, data types, nullability, unique constraints, and foreign key relationships.
- **`docs/diagrams.md`**: State transitions (achievement verification & portfolio visibility) and sequence flows.

Never invent undocumented endpoints, fields, or status codes.

---

## 2. Architecture & Reference Pattern (`_architecture_ref/`)
Mirror the exact coding style, naming conventions, and layer separation found in `apps/api/_architecture_ref/`:
- **Feature-Based Modular Structure (`src/modules/<feature>/`)**:
  - `<feature>.route.ts`: Express router, middleware binding (`requireAuth`, `authorize`, `upload`, `validate`), and controller mapping. No business logic.
  - `<feature>.controller.ts`: Extract validated `req.body`, `req.query`, `req.params`, `req.file`, and `req.user`; call service; return standardized JSON response (`{ success: true, data, meta? }`). No Prisma queries.
  - `<feature>.service.ts`: All business logic, ownership checks, state transitions, file cleanup, and Prisma operations.
- **Error Handling**:
  - Throw `AppError(message, statusCode)` for expected domain/HTTP errors.
  - Let unexpected errors bubble up to `globalErrorHandler.middleware.ts`.
  - Never expose raw stack traces or raw Prisma errors to clients. Map Prisma `P2002` (unique constraint) to `409 Conflict` and `P2025` (record not found) to `404 Not Found`.

---

## 3. Shared Validation & Strict TypeScript (`@aerofolio/shared`)
- **Do NOT** place request Zod schemas inside `apps/api/src/modules/`. Place all reusable request schemas and inferred DTO types inside `packages/shared/src/schemas/` and export them via `@aerofolio/shared`.
- **Zod v4+ Conventions**:
  - Use `z.uuid()` and `z.email()` (not deprecated `z.string().uuid()`).
  - For numeric fields arriving via `multipart/form-data` or URL query strings (`year`, `page`, `limit`), ALWAYS use `z.coerce.number().int()`.
- Keep TypeScript strict: no `any`, no `@ts-ignore`, and keep individual files clean and modular (split helper logic if a file grows beyond ~250 lines).

---

## 4. Database & Domain Business Rules
- **Atomic Registration**: `POST /api/auth/register` must create `users` and `student_profiles` inside a single `prisma.$transaction`.
- **Public Portfolio Visibility Guard**: Setting `portfolio_visibility` to `'public'` is forbidden (`400 Bad Request`) unless the student's `bio` and `avatar_url` are both populated. If a public student clears their `bio` or deletes their avatar, automatically revert `portfolio_visibility` to `'private'` (or block if explicitly required by `openapi.yml`).
- **Public Contact Fallback & Filtering**:
  - Public portfolio detail (`GET /api/portfolios/:nim`) must return `contact_email` using `student_profiles.personal_email ?? users.email`.
  - Public portfolio detail must ONLY expose achievements where `verification_status === 'verified'`.
- **Ownership Enforcement**: Students can only read/update/delete their own portfolio items (`student_profile_id === req.user.studentProfileId`). Accessing another student's item must throw `403 Forbidden`.
- **Achievement Resubmit Flow**: Any `PATCH` update to an existing achievement automatically resets `verification_status` to `'pending'` and sets `rejection_reason` to `null`.
- **Admin Verification**:
  - `verify` and `reject` actions are only valid when current `verification_status === 'pending'` (otherwise throw `400 Bad Request`).
  - `reject` requires a non-empty `rejection_reason`.

---

## 5. Local File Upload & Storage Rules (`uploads/`)
- Use `multer` disk storage configured in `src/middleware/upload.middleware.ts`.
- Save files into `uploads/{category}/` (`avatars`, `achievements`, `organizations`, `trainings`, `community-services`) using `crypto.randomUUID()` + original file extension.
- Store the relative public path (e.g., `/uploads/achievements/<uuid>.pdf`) in the database.
- Expose `express.static` for `/uploads` in `src/app.ts` **before** authentication middlewares so public assets load without a JWT.
- **Zero Orphan Files**: Whenever a file is replaced via `PATCH` or a record is deleted via `DELETE`, delete the previous local file from disk using `deleteLocalFile()` (`fs/promises.unlink`, ignoring `ENOENT`).

---

## 6. Automated Testing Mandate (Vitest + Supertest)
Every module implementation is **incomplete** until its integration test suite (`apps/api/tests/<feature>.test.ts`) is written and passing via `pnpm test`:
- Test both **happy paths** (`200`, `201`) and **edge cases** (`400` validation/state guard, `401` missing/invalid JWT, `403` wrong role or non-owner, `404` non-existent UUID, `409` duplicate NIM/email).
- Assert both HTTP status codes AND response payload structures (`res.body.success`, `res.body.data`, `res.body.error`).
- Clean up test database records and any dummy files written to `uploads/` during tests.