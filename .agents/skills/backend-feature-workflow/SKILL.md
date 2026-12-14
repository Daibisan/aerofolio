---
name: backend-feature-workflow
description: Standard operating procedure for implementing any AeroFolio backend module or endpoint group in apps/api and packages/shared.
---

# Backend Feature Implementation Workflow

Follow these 6 steps in strict order whenever implementing a new backend module or endpoint group:

1. **Inspect Contract (`apps/api/docs/openapi.yml`)**
   - Locate all endpoints belonging to the requested module.
   - Verify exact route paths, HTTP methods, auth/role requirements, `multipart/form-data` vs `application/json` payloads, query parameters, and response schemas.

2. **Define Shared Schemas (`packages/shared/src/schemas/`)**
   - Create or update `<feature>.schema.ts` using Zod v4+ (`z.uuid()`, `z.email()`, `z.coerce.number()` for multipart/query numbers).
   - Export inferred TypeScript types in `packages/shared/src/types/index.ts` and re-export from `packages/shared/src/index.ts`.

3. **Implement Service Layer (`apps/api/src/modules/<feature>/<feature>.service.ts`)**
   - Implement Prisma queries, ownership checks (`403`), state transition guards (`400`), Prisma error mapping (`P2002` -> `409`, `P2025` -> `404`), and `deleteLocalFile()` cleanup on file replacement/deletion.

4. **Implement Controller & Routes (`<feature>.controller.ts` & `<feature>.route.ts`)**
   - Wire `requireAuth`, `authorize`, `upload`, and `validate` middlewares in `<feature>.route.ts`.
   - Format all responses using `{ success: true, data, meta? }` in `<feature>.controller.ts`.
   - Mount the router in `apps/api/src/app.ts`.

5. **Write Integration Tests (`apps/api/tests/<feature>.test.ts`)**
   - Follow `apps/api/_architecture_ref/category.test.ts`.
   - Cover all success responses (`200`, `201`) and error cases (`400`, `401`, `403`, `404`, `409`), plus file upload/deletion verification on disk.

6. **Verify**
   - Run `pnpm --filter @aerofolio/shared build` (or typecheck) and `pnpm --filter api test` until all suites pass with zero errors.