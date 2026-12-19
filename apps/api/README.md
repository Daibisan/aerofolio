# AeroFolio Backend API (`apps/api`)

REST API for **AeroFolio** — Portofolio & Prestasi Digital Mahasiswa (Fakultas Sains dan Teknologi), built with Express 5, TypeScript (strict), Prisma ORM, PostgreSQL 16, and Zod validation via `@aerofolio/shared`.

---

## Prerequisites

Ensure the following tools are installed on your machine before setting up the project:

- **Node.js** `v20+` (or `v22+` recommended)
- **pnpm** `v9.15.0` (`corepack enable` or `npm install -g pnpm@9.15.0`)
- **Docker** & **Docker Compose** (for running the local PostgreSQL 16 database)

---

## Getting Started (From Fresh Clone)

### 1. Clone the Repository & Install Dependencies
Run from the **monorepo root** (`aerofolio/`):

```bash
git clone <repository-url>
cd aerofolio
pnpm install
```

### 2. Build the Shared Package (`@aerofolio/shared`)

`apps/api` depends on the internal workspace package `@aerofolio/shared`. Build it first so TypeScript and runtime imports resolve properly:

```bash
pnpm build:shared
# or: pnpm --filter @aerofolio/shared build
```

### 3. Configure Environment Variables

Copy `.env.example` inside `apps/api` to `.env`:

```bash
cp apps/api/.env.example apps/api/.env
```

Default configuration in `apps/api/.env`:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://aerofolio:aerofolio_password@localhost:5433/aerofolio_db?schema=public"
JWT_SECRET="change-me-to-a-long-random-secret-key"
JWT_EXPIRES_IN="7d"
CORS_ORIGIN="http://localhost:5173"
ADMIN_EMAIL="admin@aerofolio.ac.id"
ADMIN_PASSWORD="AdminPassword123!"
DEMO_STUDENT_EMAIL="student@mhs.uinjkt.ac.id"
```

> **Note:** `JWT_SECRET` and `ADMIN_PASSWORD` must each be at least **8 characters** long (enforced by Zod validation in `src/config/env.ts`).

### 4. Start PostgreSQL via Docker Compose

Start the `aerofolio-postgres` container (mapped to host port **`5433`** to avoid conflicts with any local PostgreSQL on `5432`):

```bash
docker compose -f apps/api/docker-compose.yml up -d
```

Verify that the container is healthy:

```bash
docker ps
```

### 5. Apply Database Schema & Generate Prisma Client

Push the Prisma schema (or run migrations) and generate the Prisma Client:

```bash
# Generate Prisma Client
pnpm --filter api db:generate

# Push schema to PostgreSQL (recommended for initial local setup)
pnpm --filter api db:push

# Or use Prisma Migrate if working with migration history
pnpm --filter api db:migrate
```

### 6. Seed Default Admin Account

Create the initial admin account using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`:

```bash
pnpm --filter api db:seed
```

Default admin credentials:

* **Email:** `admin@aerofolio.ac.id`
* **Password:** `AdminPassword123!`

### 6b. Seed Demo Portfolio Data (Optional)

To populate **80 demo records** (20 achievements with mixed `verified`/`pending`/`rejected` statuses, 20 organizations, 20 trainings, and 20 community services) for testing pagination:

1. Register a student account via the app or `POST /api/auth/register`.
2. Set `DEMO_STUDENT_EMAIL` in `apps/api/.env` to that student's email.
3. Ensure the master dummy assets (`dummy-pdf.pdf`, `dummy-jpg.jpg`, `dummy-png.png`) exist inside `apps/api/prisma/assets/`.
4. Run:

```bash
pnpm --filter api db:seed:demo
```

### 7. Start the Backend Server

**Development mode (with hot-reload via `tsx watch`):**

```bash
pnpm dev:api
# or: pnpm --filter api dev
```

**Production build & start:**

```bash
pnpm build:api
pnpm --filter api start
```

Once running, verify the endpoints:

* **API Base URL:** `http://localhost:3000`
* **Health Check:** `http://localhost:3000/health`
* **Swagger UI Docs:** `http://localhost:3000/api-docs` (available when `NODE_ENV !== "production"`)

### 8. Inspect the Database with Prisma Studio (Optional)

To view or manage database records through a visual GUI in your browser, run:

```bash
pnpm --filter api db:studio
```

---

## Running Automated Tests

The integration test suite uses **Vitest** and **Supertest** (`49` tests across `12` test files). By default, running tests loads `.env.test` (if present) and falls back to `.env`:

```bash
# Run all integration tests once
pnpm test:api
# or: pnpm --filter api test

# Run tests in watch mode
pnpm --filter api test:watch
```

> **Tip:** Integration tests truncate database tables between test cases. If you want to isolate test data from your development database, create `apps/api/.env.test` pointing to a separate test database URL.

---

## Available Scripts

### From Monorepo Root (`aerofolio/`)

| Command | Description |
| --- | --- |
| `pnpm dev:api` | Start backend server in watch mode |
| `pnpm build:api` | Compile TypeScript to `apps/api/dist` |
| `pnpm typecheck:api` | Run strict TypeScript typechecking (`tsc --noEmit`) |
| `pnpm test:api` | Run Vitest + Supertest integration test suite |
| `pnpm build:shared` | Build `@aerofolio/shared` workspace package |

### Inside `apps/api` (`pnpm --filter api <script>`)

| Script | Description |
| --- | --- |
| `dev` | Start development server (`tsx watch src/server.ts`) |
| `build` | Compile TypeScript (`tsc`) |
| `typecheck` | Check types without emitting files (`tsc --noEmit`) |
| `start` | Run compiled production build (`node dist/server.js`) |
| `test` | Execute all tests once (`vitest run`) |
| `test:watch` | Execute tests in interactive watch mode (`vitest`) |
| `db:generate` | Generate Prisma Client (`prisma generate`) |
| `db:migrate` | Create and apply Prisma migrations (`prisma migrate dev`) |
| `db:push` | Push Prisma schema directly to database (`prisma db push`) |
| `db:seed` | Seed default admin user (`tsx prisma/seed.ts`) |
| `db:seed:demo` | Seed 80 demo portfolio items (20 per module) for pagination testing (`tsx prisma/seed-demo.ts`) |
| `db:studio` | Open visual database GUI (`npx prisma studio`) |
| `uploads:check` | Preview orphaned files in `uploads/` not referenced in DB (`--dry-run`) |
| `uploads:clean` | Delete orphaned files in `uploads/` not referenced in DB |