# AeroFolio Web (`apps/web`)

Frontend web application for **AeroFolio — Portofolio & Prestasi Digital Mahasiswa (Fakultas Sains dan Teknologi)** built with React 19, TypeScript, Tailwind CSS v4, Three.js, and Vite.

## Prerequisites

- **Node.js** `v20+` (recommended `v22 LTS`)
- **pnpm** `9.15.0` (configured via `packageManager` / Corepack)
- **Backend API (`apps/api`)** running locally at `http://localhost:3000` (required for authentication, portfolio data, and file uploads)

> **No `.env` required:** `apps/web` does not need any environment file. Vite automatically proxies `/api` and `/uploads` requests to `http://localhost:3000` via `vite.config.ts`.

## Getting Started (After Cloning)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd aerofolio

```

### 2. Enable pnpm & Install Dependencies

Run from the **monorepo root** so all workspace packages are linked properly:

```bash
corepack enable
pnpm install

```

### 3. Build Shared Package & Start Backend API

From the **monorepo root**, build `@aerofolio/shared` (if required by the backend) and start the API server on port `3000`:

```bash
pnpm --filter @aerofolio/shared build
pnpm --filter api dev

```

*(Or use the root script aliases: `pnpm build:shared` and `pnpm dev:api`)*

### 4. Run the Frontend Development Server

From the **monorepo root**, always pass `--filter web` (or use the root alias):

```bash
pnpm --filter web dev

```

*(Root alias: `pnpm dev:web` — or `pnpm dev` if your terminal is already inside `apps/web`)*

Once started, open **`http://localhost:5173`** in your browser.

## Available Scripts

### From Monorepo Root (`pnpm --filter web <script>`)

| Command | Root Alias | Description |
| --- | --- | --- |
| `pnpm --filter web dev` | `pnpm dev:web` | Start Vite dev server (`http://localhost:5173`) |
| `pnpm --filter web exec tsc --noEmit` | `pnpm typecheck:web` | Run strict TypeScript type-checking |
| `pnpm --filter web build` | `pnpm build:web` | Type-check (`tsc -b`) and build production bundle to `apps/web/dist` |
| `pnpm --filter web lint` | — | Run `oxlint` static code analysis |
| `pnpm --filter web preview` | — | Preview the production build locally |

### Inside `apps/web` (`cd apps/web`)

| Command | Description |
| --- | --- |
| `pnpm dev` | Start Vite dev server |
| `pnpm build` | Type-check and build production assets |
| `pnpm lint` | Run `oxlint` |
| `pnpm typecheck` | Run Typecheck |
| `pnpm preview` | Preview production build |