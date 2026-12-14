# AGENTS.md — AeroFolio Frontend (`apps/web`)

## Frontend Commands (Run from Root)
- Scaffold (if empty): `pnpm create vite apps/web --template react-ts` (ensure `"name": "web"` in `apps/web/package.json`)
- Add dependency: `pnpm --filter web add <pkg>`
- Add devDependency: `pnpm --filter web add -D <pkg>`
- Dev server: `pnpm --filter web dev`
- Type-check: `pnpm --filter web exec tsc --noEmit`
- Build: `pnpm --filter web build`

## Frontend Execution Phases
1. **Phase 1 — Prototype to React (1:1 Migration):** Migrate `prototype_hifi.html` into modular React components using local `seedData.ts` and state-based shell switching (`guest` / `student` / `admin`). Do NOT install `react-router` or fetch external APIs yet.
2. **Phase 2 — Routing & Authorization Guards:** Install `react-router` and map shareable URLs (`/`, `/p/:nim`, `/student/*`, `/admin/*`) with role-based route guards (`ProtectedRoute`) redirecting unauthorized users cleanly.
3. **Phase 3 — Backend API Integration:** Replace `seedData.ts` calls with typed `fetch` services aligned with `@aerofolio/shared` Zod schemas, adding async loading, empty, and error states without breaking the 1:1 visual layout.

## Non-Negotiable Visual & Functional Fidelity (All Phases)
1. **Zero UI/UX Redesign:** Preserve 100% of the Daytime Light Frutiger Aero aesthetic, colors, gradients, glassmorphism blur values, specular highlights, border radii, font stacks, spacing, responsive breakpoints (`xl:flex` vs `xl:hidden`), and layout structure from `prototype_hifi.html`.
2. **Preserve Exact Copy & Bilingual Dictionary:** Keep all Indonesian (`id`) and English (`en`) strings in `translations` and `uiText` verbatim.
3. **Preserve All Interactive Behaviors & Quirks:**
   - Custom `easeOutCubic` wheel-scroll snap (`{ passive: false }`) between `#hero-section` and `#explore-portfolios`.
   - Dynamic `md:min-h-[476px]` toggle on `#portfolio-cards-grid` when search results are empty.
   - Sticky Prodi filter bar (`is-stuck` state).
   - Three.js 3D "Aero Buddy" mascot (`r128` equivalent API in `three`) with custom GLSL `ShaderMaterial` (`createAquaGelMaterial`), `BackSide` outlines, 4 floating bubbles, and pointer drag/parallax.
   - Phase 1 demo login supporting `'1'`/`'1'` (`mhs@gmail.com`) for Student and `'2'`/`'2'` (`admin@gmail.com`) for Admin.
   - Standalone portfolio preview (`previousShellBeforePortfolio` & `previousScrollYBeforePortfolio`), 13x13 SVG QR generator, SVG portrait avatar generator, `FileReader` photo upload, and `@media print` PDF rules.
   - Keep Admin mobile nav behavior (`dashboard` / `verifications` rendering) 1:1 as in the original HTML.

## Code Architecture, State & Auth Rules
1. **Skill Compliance:** Always apply `.agents/skills/html-to-react` alongside `react-vite-best-practices`, `typescript-react-patterns`, and `tailwind-best-practices`.
2. **No Monolithic Files:** Keep every component, hook, data module, and utility under `src/` focused on a single responsibility and under **250 lines**. `src/App.tsx` must stay under **150 lines**.
3. **Tailwind CSS v4 Standards:**
   - Use `@tailwindcss/vite` and `@import "tailwindcss";` in `src/index.css`.
   - Map all 10 custom `aero*` color tokens (`aeroPrimary` through `aeroBorder`) and `font-aero` into `@theme` in `src/index.css`.
   - Keep custom Frutiger Aero CSS rules verbatim in `src/styles/aero-theme.css`.
4. **Context Management & Authorization Hygiene:**
   - Centralize global UI state (language `id`/`en`, active user session, role, modals, toasts) in `src/context/AppContext.tsx` (split `AuthContext` in Phase 2/3 if `AppContext` exceeds 250 lines).
   - Enforce strict role boundaries (`guest`, `student`, `admin`) at both UI/route level and API token/cookie attachment in `src/services/apiClient.ts` (Phase 3).
5. **React Idiomatic State & Strict Mode Hygiene:**
   - Replace inline DOM event attributes and `innerHTML` with controlled React components.
   - Use `navigator.clipboard.writeText(...)` (with fallback) instead of `document.execCommand('copy')`.
   - Replicate scrollbar-width `paddingRight` compensation in `useScrollLock`.
   - **Three.js Strict Mode Safety (`AeroMascot3D.tsx`):** Clear container children on mount, store `animationFrameId`, remove `window` listeners, and dispose geometries, materials, and `WebGLRenderer` on unmount.
6. **NPM Packages Over CDNs:** Use `three` and `@types/three` via `pnpm`; remove Tailwind and Three.js CDN `<script>` tags, keeping only Google Fonts `Open Sans` in `index.html`.

## Target Directory Structure (`apps/web/src/`)

```text
src/
├── types/          # aerofolio.ts (replaced/extended by @aerofolio/shared in Phase 3)
├── data/           # seedData.ts (Phase 1–2)
├── services/       # apiClient.ts & domain API modules (Phase 3)
├── i18n/           # dictionary.ts
├── context/        # AppContext.tsx (+ AuthContext.tsx if needed)
├── hooks/          # useSmoothWheelScroll.ts, useStickyObserver.ts, useScrollLock.ts
├── styles/         # aero-theme.css
├── components/
│   ├── common/     # AmbientBackground, AppHeader, AppFooter, AvatarOrb, StatusBadge, QrCodeSvg, QrCodeModal, DocumentPreviewModal, WorkspaceModal, ToastNotification
│   ├── landing/    # HeroSection, AeroMascot3D, DirectorySection, ProdiStickyBar, PortfolioCard, PaginationBar
│   ├── auth/       # AuthModal, LoginForm, RegisterForm
│   ├── portfolio/  # StandalonePortfolioPage
│   ├── student/    # StudentShell, StudentDashboard, StudentAchievementsPage, StudentOrganizationsPage, StudentTrainingsPage, StudentCommunityPage, StudentProfilePage + form modals
│   └── admin/      # AdminShell, AdminDashboard, AdminVerificationsPage, AdminVerificationModal
├── App.tsx         # Top-level shell/router & global modal/toast outlet (< 150 lines)
└── main.tsx        # Entry point
```

## Documentation Rule (`apps/web/README.md`)
- After completing a milestone or passing `pnpm --filter web build`, update `apps/web/README.md` with a concise technical summary of each implemented feature, including:
  - Feature overview & user flow
  - Key components, hooks, and state/context involved
  - Setup, dev, type-check, and build commands (`pnpm`)