# AeroFolio

**AeroFolio** is a digital student portfolio and achievement management platform designed for the Faculty of Science and Technology (FST). It enables students to showcase verified academic and non-academic achievements alongside organizational, training, and community service records, while providing faculty administrators with a structured verification workflow and analytics dashboard.

---

## Key Features

- **Public Portfolio Explorer**: Browse public student portfolios with search and major filtering, view detailed verified achievements, activity histories, and direct contact links.
- **Student Workspace**: Manage personal profile and visibility settings (`public`/`private`), upload avatars, and submit achievements, organizations, trainings, and community services with multi-file evidence attachments.
- **Admin Verification & Analytics**: Monitor faculty-wide achievement statistics, category distributions, annual trends, and verify or reject student achievement submissions with review feedback.
- **End-to-End Type Safety**: Shared Zod schemas and TypeScript contracts across frontend and backend via `@aerofolio/shared`.

---

## Monorepo Structure

```text
aerofolio/
├── apps/
│   ├── web/              # React + Vite frontend application
│   └── api/              # Express + Prisma + PostgreSQL REST API
├── packages/
│   └── shared/           # Shared Zod validation schemas & TypeScript types (@aerofolio/shared)
├── package.json          # Root pnpm workspace configuration & scripts
└── pnpm-workspace.yaml   # Workspace package definitions

```

For detailed setup, environment variables, and service-specific documentation, refer to each application's README:

* **Frontend Guide**: [`apps/web/README.md`](https://www.google.com/search?q=./apps/web/README.md)
* **Backend API Guide**: [`apps/api/README.md`](https://www.google.com/search?q=./apps/api/README.md)

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend (`apps/web`)** | React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, Three.js, Oxlint |
| **Backend (`apps/api`)** | Node.js, Express 5, TypeScript, Prisma ORM, PostgreSQL 16 (Docker), Multer, JWT, Swagger UI |
| **Shared (`packages/shared`)** | TypeScript, Zod v4 |
| **Testing & Tooling** | Vitest, Supertest, pnpm Workspaces (`pnpm@9.15.0`) |

---

## Quick Start Overview

1. **Install dependencies** from the monorepo root:

```bash
pnpm install

```

2. **Build the shared contract package** (`@aerofolio/shared`):

```bash
pnpm build:shared

```

3. **Configure & run each service**:

* Follow [`apps/api/README.md`](https://www.google.com/search?q=./apps/api/README.md) to start PostgreSQL via Docker, configure `.env`, push/migrate the database schema, seed the admin user, and run the backend server (`http://localhost:3000`).
* Follow [`apps/web/README.md`](https://www.google.com/search?q=./apps/web/README.md) to start the Vite development server (`http://localhost:5173`).

---

## Root Workspace Scripts

Run these commands from the root `aerofolio/` directory:

| Command | Description |
| --- | --- |
| `pnpm build:shared` | Build `@aerofolio/shared` package |
| `pnpm typecheck:shared` | Run TypeScript typecheck on `@aerofolio/shared` |
| `pnpm dev:api` | Start backend API in watch mode |
| `pnpm build:api` | Build backend API for production |
| `pnpm typecheck:api` | Run TypeScript typecheck on `apps/api` |
| `pnpm test:api` | Run backend integration tests (Vitest + Supertest) |
| `pnpm dev:web` | Start frontend Vite dev server |
| `pnpm build:web` | Build frontend for production |
| `pnpm typecheck:web` | Run TypeScript typecheck on `apps/web` |

### Running Workspace Scripts Directly with `--filter`

You can run any package-specific script (including ones without a root alias, like `lint` or `preview`) directly from the root `aerofolio/` directory using:

```bash
pnpm --filter <package-name> <script>

```

Workspace package names: `web` (`apps/web`), `api` (`apps/api`), and `@aerofolio/shared` (`packages/shared`).

Examples:

```bash
# Frontend (apps/web)
pnpm --filter web dev
pnpm --filter web lint
pnpm --filter web build
pnpm --filter web preview
pnpm --filter web exec tsc --noEmit

# Backend (apps/api)
pnpm --filter api dev
pnpm --filter api build
pnpm --filter api test

# Shared package (packages/shared)
pnpm --filter @aerofolio/shared build
pnpm --filter @aerofolio/shared typecheck