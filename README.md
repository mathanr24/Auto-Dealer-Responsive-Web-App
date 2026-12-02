# Delhi MotoCare — Two-Wheeler Service Booking & History Tracker

A fast, accessible, mobile-first React + TypeScript front-end application for a fictional Delhi NCR two-wheeler dealership group (**Karol Bagh**, **Okhla Phase II**, **Rohini Sector 7**, and **Lajpat Nagar**).

## Key Features

- **Six Responsive Screens (Lazy-Loaded Routes):**
  1. **Home (`/`)** — Dealership overview, quick registration lookup, live bay KPIs, and Delhi hub shortcuts.
  2. **Vehicle & Service Directory (`/vehicles`)** — Search, multi-criteria filters (hub, fuel/EV type, service status), sorting, pagination, loading skeletons, empty state, and simulated API error + retry.
  3. **Vehicle Detail & History (`/vehicles/:id`)** — Safe image fallback for missing/broken photos, long-name text wrapping, warranty specs, and chronological service timeline (including empty-history state).
  4. **Multi-Step Service Booking Form (`/book`)** — 4-step wizard (`Vehicle` → `Service & Hub` → `Owner Contact` → `Review & Confirm`) with per-step validation, `role="alert"` error summaries, `aria-invalid`/`aria-describedby` wiring, and step-heading focus management.
  5. **Owner Profile & Garage (`/profile`)** — Owner details, saved two-wheelers (with empty-garage edge-case simulation), and active/past bookings.
  6. **Service Advisor Console (`/admin`)** — Live bay queue summary, search/filters, responsive table/cards, and inline status updates (`PATCH /api/bookings/:id`).
- **Mock REST API (MSW):** Seeded in `src/mocks/db.json` with realistic Delhi two-wheelers and explicit edge cases (empty service history, empty garage toggle, very long model/owner names, `null` and 404 image URLs, and simulated API failures).
- **Accessibility (WCAG 2.1 AA):** Skip-to-main-content link, semantic landmarks, keyboard-navigable responsive drawer (`Escape` closes), high-contrast CSS tokens, `:focus-visible` outlines, and `jest-axe` assertions.
- **Stretch — PWA & Bundle Optimization:** Route-level `React.lazy` + `Suspense`, manual vendor/redux chunks, and unified Workbox + MSW Service Worker (`src/sw.ts`) for offline caching.

## Architecture & State Choices

- **Component Structure:**
  - `src/components/ui/`: Reusable, domain-agnostic accessible primitives (`Input`, `Select`, `StatusBadge`, `SafeImage`, `Pagination`, `Stepper`).
  - `src/components/layout/`: `AppShell` (header, mobile nav, offline banner, footer) and `PageStatus` (`LoadingSkeleton`, `EmptyState`, `ErrorBanner`).
  - `src/features/*`: Screen-level containers co-located with feature slices and component tests.
- **State Management:**
  - **Server State (RTK Query — `src/app/api.ts`):** Manages caching, loading/error states, and automatic cache invalidation when creating bookings (`POST /api/bookings`) or updating advisor statuses (`PATCH /api/bookings/:id`).
  - **Multi-Step Client State (Redux Slice — `src/features/booking/bookingSlice.ts`):** Preserves booking draft data across wizard steps and Back/Next navigation.
  - **URL Search State (`useSearchParams`):** Stores directory search, filters, sort order, and page number in the URL so filtered views are shareable and browser Back/Forward works naturally.
  - **Local State (`useState`):** Scoped strictly to ephemeral UI controls (mobile drawer open/close, QA simulation toggles, validation errors).

## Wireframes

Responsive desktop + mobile wireframes for all six screens are available in [`docs/wireframes/`](./docs/wireframes/README.md):
- [01-home.svg](./docs/wireframes/01-home.svg)
- [02-listing.svg](./docs/wireframes/02-listing.svg)
- [03-detail.svg](./docs/wireframes/03-detail.svg)
- [04-booking-form.svg](./docs/wireframes/04-booking-form.svg)
- [05-profile.svg](./docs/wireframes/05-profile.svg)
- [06-admin.svg](./docs/wireframes/06-admin.svg)

## Scripts

```bash
npm install        # Install dependencies
npm run dev        # Start Vite dev server with MSW
npm test           # Run Jest + React Testing Library + jest-axe tests
npm run typecheck  # Run TypeScript check
npm run build      # Production build + PWA service worker into dist/
npm run preview    # Preview production build locally
```

## Deployment

- **Netlify:** Pre-configured via `netlify.toml` (builds `dist/` with SPA fallback `/* -> /index.html`).
- **Vercel:** Pre-configured via `vercel.json` (rewrites SPA routes while preserving `/sw.js`, `/mockServiceWorker.js`, and static assets).
