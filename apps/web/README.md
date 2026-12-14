# AeroFolio Web (`apps/web`)

Frontend web application for **AeroFolio — Portofolio & Prestasi Digital Mahasiswa (Fakultas Sains dan Teknologi)** built with React, TypeScript, Tailwind CSS v4, Three.js, and Vite.

## Implemented Milestones

### Stage 1: Scaffold & Tailwind v4 Setup
- **Setup & Tooling:** Initialized Vite (`8.4.x`) + React (`19.3.x`) + TypeScript (`strict: true` in `tsconfig.app.json`) workspace package (`"name": "web"`).
- **Dependencies:** Installed `three` and dev dependencies `@types/three`, `tailwindcss`, `@tailwindcss/vite`.
- **Vite Configuration (`vite.config.ts`):** Configured `@tailwindcss/vite` plugin alongside `@vitejs/plugin-react` and `@` path alias to `./src`.
- **HTML & Fonts (`index.html`):** Set `<html lang="id">`, page title (`AeroFolio — Portofolio & Prestasi Digital Mahasiswa`), and Google Fonts `Open Sans` (400, 500, 600, 700), removing legacy CDN scripts.
- **Tailwind v4 & Frutiger Aero Design System:**
  - `src/index.css`: Configured `@import "tailwindcss";` and `@theme` with all 10 `aero*` color tokens (`aeroPrimary` through `aeroBorder`) and `font-aero`.
  - `src/styles/aero-theme.css`: Extracted Daytime Light Frutiger Aero glassmorphism, sunbeam, bubble, button, input, badge, and avatar styles verbatim from `prototype_hifi.html` and imported in `src/main.tsx`.

## Commands (Run from Monorepo Root)

- **Dev server:** `pnpm --filter web dev`
- **Type-check:** `pnpm --filter web exec tsc --noEmit`
- **Production build:** `pnpm --filter web build`
