---
name: html-to-react
description: Step-by-step chunked migration workflow for converting prototype_hifi.html into a modular React + TypeScript + Tailwind CSS v4 + Vite application with strict 1:1 visual fidelity.
---

# Chunked HTML-to-React Migration Playbook

## Prerequisite Skills
Before writing code in each stage, consult the workspace's installed skills:
- `react-vite-best-practices` (component composition, hooks, Three.js lifecycle cleanup, Vite config)
- `typescript-react-patterns` (strict interfaces, discriminated unions, typed event handlers)
- `tailwind-best-practices` (Tailwind v4 `@import "tailwindcss";` and `@theme` configuration)

## Execution Protocol (Mandatory Incremental Chunks)
Locate `prototype_hifi.html` in the workspace (root or `/legacy-html`). Never attempt to convert `prototype_hifi.html` in a single pass. Execute strictly in the following 6 stages, verifying each stage before proceeding to the next.

### Stage 1: Scaffold & Tailwind v4 Setup
1. Verify/initialize Vite + React + TypeScript project using `pnpm`.
2. Install dependencies: `pnpm add three` and `pnpm add -D @types/three tailwindcss @tailwindcss/vite`.
3. Configure `vite.config.ts` with `@tailwindcss/vite`.
4. Read lines `1–35` of `prototype_hifi.html`: copy the Google Fonts `<link>` (`Open Sans`) and page `<title>` into `index.html` (omit Tailwind and Three.js CDN `<script>` tags).
5. Create `src/index.css` with `@import "tailwindcss";` and `@theme` mapping all 10 `aero*` color tokens (`aeroPrimary` through `aeroBorder`) and `font-aero`.
6. Extract lines `37–543` of `prototype_hifi.html` verbatim into `src/styles/aero-theme.css` and import it in `src/main.tsx`.

### Stage 2: Types, i18n & Seed Data Extraction
1. Read lines `1051–1278` and `1557–1835` of `prototype_hifi.html` to extract all dictionaries and seed data shapes.
2. Create `src/types/aerofolio.ts` with strict interfaces (`StudentPortfolio`, `Achievement`, `OrganizationItem`, `TrainingItem`, `CommunityServiceItem`, `AdminActivityLog`, `AchievementStatus`, `UserRole`, `Language`).
3. Create `src/i18n/dictionary.ts` containing `translations`, `uiText`, and a typed `tr()` helper.
4. Create `src/data/seedData.ts` containing `fstProdiList`, `orbGradients`, `prodiTopAccent`, `allStudentPortfolios`, `allAchievementsData`, `studentOrganizations`, `studentTrainings`, `studentCommunityServices`, and `adminActivityLogs`.

### Stage 3: Global State Context & Shared UI Primitives
1. Read lines `545–555`, `878–1048`, and `1281–1554` of `prototype_hifi.html`.
2. Create `src/hooks/useScrollLock.ts` (preserving scrollbar-width `paddingRight` compensation).
3. Create `src/context/AppContext.tsx` managing `currentLang`, `currentRole`, active shell routing, `previousShellBeforePortfolio`, `previousScrollYBeforePortfolio`, `studentProfileState`, CRUD mutations, admin verification actions, modal state, and toast notifications.
4. Build shared components in `src/components/common/`:
   - `AmbientBackground.tsx`, `AppHeader.tsx`, `AppFooter.tsx`
   - `AvatarOrb.tsx` (photo avatar vs. SVG portrait / glossy 3D orb initials)
   - `StatusBadge.tsx` (`terverifikasi`, `menunggu`, `ditolak`)
   - `QrCodeSvg.tsx` (13x13 deterministic SVG generator) & `QrCodeModal.tsx` (with `navigator.clipboard.writeText`)
   - `DocumentPreviewModal.tsx`, `WorkspaceModal.tsx`, and `ToastNotification.tsx`

### Stage 4: Public Landing Page, Auth Modal & Three.js Mascot
1. Read lines `558–695`, `893–1048`, `1150–1278`, and `2046–2224` of `prototype_hifi.html`.
2. Build `src/components/landing/AeroMascot3D.tsx`:
   - Port the exact Three.js scene (camera `fov: 36, z: 7.2`, custom GLSL `createAquaGelMaterial`, `BackSide` royal outline meshes, `SphereGeometry` head, `LatheGeometry` torso & arms, 4 floating eco/aqua bubbles, pointer drag + mouse parallax).
   - Enforce React Strict Mode safety: clear container children on setup, store `animationFrameId`, remove `window` listeners, and dispose geometries, materials, and `WebGLRenderer` on unmount.
3. Build `HeroSection.tsx`, `ProdiStickyBar.tsx` (with `useStickyObserver`), `PortfolioCard.tsx`, `PaginationBar.tsx`, and `DirectorySection.tsx` (preserving dynamic `md:min-h-[476px]` when empty).
4. Build `src/hooks/useSmoothWheelScroll.ts` implementing the `easeOutCubic` wheel transition (`{ passive: false }`) between `#hero-section` and `#explore-portfolios`.
5. Build `src/components/auth/AuthModal.tsx` (`LoginForm` supporting both `'1'`/`'1'` + `'mhs@gmail.com'` and `'2'`/`'2'` + `'admin@gmail.com'`, plus `RegisterForm`).

### Stage 5: Standalone Portfolio Page, Student Portal & Admin Portal
1. **Standalone Portfolio Page** (lines `830–875` & `1281–1458`): Build `StandalonePortfolioPage.tsx` with contextual back navigation (restoring shell & scroll position) and `@media print` support.
2. **Student Workspace** (lines `698–764` & `1623–2043`):
   - `StudentShell.tsx` (preserving two-tier `xl:flex` vs `xl:hidden` responsive nav).
   - `StudentDashboard.tsx`, `StudentAchievementsPage.tsx` + `AchievementFormModal.tsx`, `StudentOrganizationsPage.tsx` + `OrganizationFormModal.tsx`, `StudentTrainingsPage.tsx` + `TrainingFormModal.tsx`, `StudentCommunityPage.tsx` + `CommunityFormModal.tsx`, and `StudentProfilePage.tsx` (`FileReader` image upload/delete + public visibility toggle).
3. **Admin Workspace** (lines `767–827` & `1838–2043`):
   - `AdminShell.tsx` (preserving `#admin-pending-nav-pill` badge and existing mobile nav behavior).
   - `AdminDashboard.tsx` (5 stat cards, category horizontal bars, 2022–2026 vertical bar chart).
   - `AdminVerificationsPage.tsx` + `AdminVerificationModal.tsx` (split-view document preview + approve/reject with required reason validation).

### Stage 6: Final Audit & Build Verification
1. Verify `App.tsx` is clean and concise (< 150 lines) and every module obeys the < 250 lines rule.
2. Run `pnpm exec tsc --noEmit` and fix all TypeScript strictness errors.
3. Run `pnpm build` and confirm a zero-error production bundle.
4. Keep `prototype_hifi.html` untouched until visual parity is confirmed in the browser, then provide a summary of migrated modules.
