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

### Stage 2: Domain Types, Bilingual i18n & Seed Data
- `src/types/aerofolio.ts`: Strict TypeScript interfaces and union types for portfolios, student profiles, achievements, organizations, trainings, community service, and admin logs.
- `src/i18n/translations.ts`, `uiTextId.ts`, `uiTextEn.ts`, `dictionary.ts`: Modular ID/EN localization dictionaries and typed `tr()` helper.
- `src/data/constants.ts` & `src/data/seedData.ts`: FST study program constants, Frutiger Aero gradient tokens, SVG avatar generator, and initial demo datasets.

### Stage 3: Global State Context & Shared UI Primitives
- `src/hooks/useScrollLock.ts` & `src/utils/portfolioHelpers.ts`: Body scroll-lock management with scrollbar width compensation and profile-to-directory synchronization helpers.
- `src/context/AppContext.tsx`: Centralized state management for active shell routing, role sessions (`student`/`admin`), bilingual toggle (`ID`/`EN`), portfolio preview state, CRUD state, modals, and toast notifications.
- `src/components/common/`: Reusable Frutiger Aero UI primitives (`AmbientBackground`, `AppHeader`, `AppFooter`, `AvatarOrb`, `StatusBadge`, `QrCodeSvg`, `WorkspaceModal`, `QrCodeModal`, `DocumentPreviewModal`, and `ToastNotification`).

### Stage 4: Public Landing Page, Auth Modal & Three.js 3D Mascot
- `src/hooks/useSmoothWheelScroll.ts`: Smooth `easeOutCubic` wheel and anchor transition between `#hero-section` and `#explore-portfolios`.
- `src/components/landing/AeroMascot3D.tsx`: Interactive Three.js WebGL mascot with custom GLSL aqua-gel shaders, `BackSide` outlines, floating bubbles, pointer drag/parallax, and Strict Mode resource disposal.
- `src/components/landing/`: Modular `PublicShell`, `HeroSection`, `DirectorySection`, `ProdiStickyBar`, `PortfolioCard`, and `PaginationBar`.
- `src/components/auth/`: `AuthModal`, `LoginForm`, and `RegisterForm` supporting Student and Admin workspace routing.

### Stage 5: Standalone Portfolio, Student Portal, Admin Portal & Root Orchestration
- `src/components/portfolio/PortfolioShell.tsx`: Standalone public digital CV view with verified achievements, organizations, trainings, community service, QR code, and print/PDF export.
- `src/components/student/`: Complete Student Portal (`StudentShell`, `StudentDashboardPage`, `StudentAchievementsPage`, `StudentOrganizationsPage`, `StudentTrainingsPage`, `StudentCommunityPage`, `StudentProfilePage`) with full CRUD, photo upload/deletion, and public visibility toggle.
- `src/components/admin/`: Campus Verifier Portal (`AdminShell`, `AdminDashboardPage`, `AdminVerificationsPage`) with analytics overview, document inspection, approve/reject workflows, and CSV export.
- `src/App.tsx`: Top-level shell router wrapped in `AppProvider` with global modals and toast feedback.

### Stage 6: Final Audit & Build Verification
- **Root Orchestration Audit:** Verified `src/App.tsx` remains concise (29 lines, well under the 150-line threshold) and delegates all domain logic, routing, and modal states cleanly to `AppProvider` and dedicated shell components.
- **Admin Portal & Verification UX Parity:** Audited `AdminShell`, `AdminDashboardPage`, and `AdminVerificationsPage` against `prototype_hifi.html`—confirming top-navbar pending counter badges, unified `card-aero-main` headers, KPI orb cards, adaptive multi-file certificate previews, and automatic verification modal state restoration when returning from a student's public portfolio.
- **TypeScript & Production Bundle Verification:** Validated strict TypeScript compilation (`pnpm --filter web exec tsc --noEmit`) and zero-error Vite production bundling (`pnpm --filter web build`) with full 1:1 visual parity confirmed in browser.

### Stage 7: URL Routing & Role-Based Route Protection
- **Router Setup (`react-router-dom`):** Installed `react-router-dom` and wrapped `<App />` with `<BrowserRouter>` in `src/main.tsx`, replacing manual state-based shell switching with declarative URL routing in `src/router/AppRoutes.tsx`.
- **Role-Based Authorization (`src/router/ProtectedRoute.tsx`):** Implemented route guards protecting `/student/*` and `/admin/*` workspaces based on `currentRole` (persisted via `sessionStorage`), redirecting unauthenticated users to `/` and preventing cross-role URL access.
- **Nested Workspace Layouts & NavLinks:** Refactored `StudentShell` and `AdminShell` to use `<NavLink>` active states and `<Outlet />` sub-routes (`/student/dashboard`, `/student/achievements`, `/student/organizations`, `/student/trainings`, `/student/community`, `/student/profile`, `/admin/dashboard`, `/admin/verifications`).
- **Dynamic Portfolio & Query-Synced Verification Modal:**
  - Updated `PortfolioShell` to resolve student profiles via `/portfolio/:nim` (`useParams`) with real origin URLs for QR codes and history-aware back navigation (`navigate(-1)`).
  - Synced the admin document inspection modal in `AdminVerificationsPage` with `?review=<id>` (`useSearchParams`) so the verification modal automatically restores when returning from a student's portfolio preview.

### Stage 8: Backend REST API Integration & JWT Authentication
- **Vite Dev Server Proxy (`vite.config.ts`):** Configured local proxy rules forwarding `/api` and `/uploads` requests to `http://localhost:3000`.
- **Typed API Service & Domain Adapters (`src/services/api.ts`):** Implemented centralized fetch client with automatic JWT `Authorization: Bearer` injection, structured Zod error extraction, and bidirectional mappers aligning backend enums/schemas with UI state.
- **Real Authentication & Session Persistence:** Connected `LoginForm`, `RegisterForm`, and `AppContext` to `POST /api/auth/login` and `POST /api/auth/register` with `localStorage` token persistence and automatic hydration of student/admin workspace data.
- **Public Portfolios & Live Asset Previews:** Connected directory listings (`GET /api/portfolios`), student portfolio views (`GET /api/portfolios/:nim`), and `DocumentPreviewModal` to render live PDF and image assets served from `/uploads/...`.
- **Student Portal & Admin Verification Workflows:** Wired student profile updates, avatar uploads (`PATCH /api/students/me/avatar`), avatar deletion (`DELETE /api/students/me/avatar`) with automatic 6-palette Frutiger Aero glossy initials orb fallback and unrestricted public portfolio visibility, plus `multipart/form-data` CRUD for achievements, organizations, trainings, and community services, alongside admin analytics (`GET /api/admin/dashboard`) and verification actions (`verify`/`reject`).

### Stage 9: Layout Refinements, Pagination & UX Polish
- **Landing Page & Scroll Alignment:** Fixed `#explore-portfolios` section spacing, sticky Prodi filter bar positioning, smooth wheel scroll transitions, and reduced top padding across directory, student, and admin main containers.
- **Sticky Footer & Shell Framing:** Resolved floating footer layout issues on short-content views across public, student, and admin shells.
- **Consistent Pagination System:** Standardized pagination rules and layout across `DirectorySection` (using `ITEMS_PER_PAGE`), `StudentOrganizationsPage`, `StudentCommunityPage`, `StudentAchievementsPage`, `StudentTrainingsPage`, and `AdminVerificationsPage`.
- **Multi-File Evidence & Admin Code Organization:** Updated evidence handling across student pages to consistently support multiple supporting files, corrected annual trend chart data rendering in `AdminDashboardPage`, and reorganized `AdminVerificationsPage` for cleaner readability and maintainability.

### Stage 10: Activity Period Range Inputs & Mandatory Evidence Validation
- **Flexible Date-Range Period Pickers:** Replaced integer `year` inputs in `StudentTrainingsPage` and `StudentCommunityPage` with structured `Start Date` (required) and `End Date` (optional) date pickers that serialize into localized readable period strings (`activity_period` for trainings and `event_date` for community services) aligned with `StudentOrganizationsPage`.
- **Mandatory Supporting Evidence Enforcement:** Enforced required 1–5 file uploads (certificates/documentation) on both `StudentTrainingsPage` and `StudentCommunityPage` across create and edit flows, including existing-file retention tracking (`remove_evidence_urls`).
- **API & Portfolio Display Alignment:** Updated domain types (`src/types/aerofolio.ts`), API mappers (`mapTrainingFromApi` and `mapCommunityFromApi` in `src/services/api.ts`), seed data (`src/data/seedData.ts`), and `PortfolioShell` to consistently display `activity_period` and `event_date` ranges[cite: 23, 24, 25].

## Commands (Run from Monorepo Root)

- **Dev server:** `pnpm --filter web dev`
- **Type-check:** `pnpm --filter web exec tsc --noEmit`
- **Production build:** `pnpm --filter web build`