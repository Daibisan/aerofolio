# AGENTS.md — AeroFolio Monorepo Rules

## Repository Overview
- **Project:** AeroFolio — Portofolio & Prestasi Digital Mahasiswa (Fakultas Sains dan Teknologi)
- **Architecture:** `pnpm` workspace monorepo (`pnpm-workspace.yaml`):
  - `apps/web`: Frontend web application.
  - `apps/api`: Backend REST API & database layer.
  - `packages/shared`: Shared validation schemas & TypeScript types (`@aerofolio/shared`).

## Global Engineering Rules
1. **Contract & Code Quality Enforcement:**
   - **Package Manager (`pnpm` Only):** Never run `npm` or `yarn`, and never generate `package-lock.json` or `yarn.lock`. Run workspace commands from root using `pnpm --filter <package> ...`.
   - **Strict TypeScript:** Enforce `strict: true` across all packages. Zero `any` types and zero `@ts-ignore` / `@ts-expect-error`.
   - **End-to-End Contract Boundary:** Keep `packages/shared` pure TypeScript + Zod only (no frontend UI or backend runtime imports such as Prisma/Express).
   - **Scoped Agent Instructions:** Always read the local `AGENTS.md` inside `apps/web/` or `apps/api/` before scaffolding or modifying code in that workspace.
2. **Incremental Chunking Execution:**
   - Break feature development into small, isolated, and measurable modules/stages (never implement an entire application or monolithic file in a single pass) to prevent code hallucination and enable step-by-step human code review.
3. **Compilation Audit & Automatic Documentation:**
   - After completing every module or stage, verify TypeScript type validity (`tsc --noEmit`) and ensure the build passes (`pnpm --filter <package> build`) with zero errors before moving on.
   - Automatically update the technical feature summary in the respective workspace's `README.md` (`apps/web/README.md` or `apps/api/README.md`) upon completing each feature or milestone.
4. **Git Branching & Human-Confirmed Commits:**
   - **Branching Strategy:** Never develop features directly on `main`. Always work on a dedicated branch matching `<type>/<scope>/<task>` (`chore/monorepo/init`, `feat/web/<feature>`, `feat/api/<feature>`, `fix/<scope>/<issue>`), and merge back to `main` only after the build passes.
   - **Ask Before Committing:** Never run `git commit` automatically. After passing `tsc --noEmit`, `build`, and updating `README.md`, show `git status` and propose an atomic **Conventional Commit** message (`chore(monorepo): ...`, `feat(web): ...`, `feat(api): ...`, `fix(web): ...`), then wait for explicit user approval before committing.
   - **Clean History:** Keep commits atomic (one logical stage/feature per commit) and never stage `.env` secrets or broken builds. use `--no-ff` so the commit history has the merge branch visual.