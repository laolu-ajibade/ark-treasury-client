<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

# AGENTS.md (`client/` — `ark-treasury-web`)

This file provides development standards, architectural rules, and operational guidance when working in `client/` for **Ark Treasury** (transaction ingestion, liquidity monitoring, exception quarantine, and grounded financial intelligence for `NGN` accounts in `WAT / UTC+01:00`).

---

# MANDATORY: Check When Done — NEVER SKIP THIS

AFTER EVERY CODE CHANGE, WITHOUT EXCEPTION, YOU MUST:
1. **No Magic Strings for Logic / No UI Copy Constants Bloat** — Define named constants, enums, or configuration maps for strings/values with semantic logic (API routes, query params, enum/status values, `localStorage` keys, action types, calculation thresholds, exception categories, risk rule types). DO NOT extract standard JSX markup, UI labels, form placeholders, button text, headings, or English sentences into artificial constants dictionaries. Standard UI copy belongs directly in component JSX.
2. **Do not save interfaces in component files** — Move all interfaces and types to `src/types/{domain}.ts`.
3. **Scan related functions, export counterparts, shared schemas, and sibling services** for anything missing, broken, or inconsistent with the change.
4. **Briefly explain** the problem, the fix applied, and any important considerations.
5. **Run Verification Suite**:
   - `npm run check` (Biome linting & formatting)
   - `npm run type-check` (`tsc --noEmit` with 0 errors and zero `any`)
   - `npm run test` (Vitest unit test suite)
6. **End With Completion Confirmation** — `"Nothing important appears to be missing."`

---

# CORE RULES

- **STANDALONE & INDEPENDENT DEPLOYMENT:**
  `client/` (`ark-treasury-web`) is a 100% standalone, independently deployed Next.js App Router project. It MUST NOT depend on `server/` (`ark-treasury-api`) or any shared root monorepo packages. All types, DTOs, Zod schemas, and API client interfaces must remain completely self-contained within `client/`.

- **DESIGN SYSTEM COMPLIANCE (`client/DESIGN.md`) & TAILWIND UTILITY FIRST:**
  All UI, visual design, color palettes (`primary` `#003FB1`, `primary-container` `#1A56DB`, `surface` `#F9F9FF`, `surface-container-low` `#F1F3FF`, `surface-container-lowest` `#FFFFFF`, `on-surface` `#181C24`, `success` `#15803D`, `error` `#BA1A1A`), typography (**Aeonik** for UI/headings, **Aeonik Fono** for mono, with **Tomato Grotesk** optional display), `12px`/`16px` rounded shapes, tonal layering, and `120ms`/`250ms` motion curves must strictly follow `client/DESIGN.md`.
  - All UI styling must strictly use **Tailwind CSS utility classes** and semantic design tokens defined in `@theme` in `src/app/globals.css`.
  - Never hardcode hex colors (`bg-[#...]`, `text-[#...]`, `border-[#...]`) in component JSX, and never write non-standard arbitrary media query classes like `[max-width:750px]:*`. Always use official Tailwind breakpoint prefixes: `sm:`, `md:`, `lg:`, `xl:`.

- **COMPONENT INTERFACES IN TYPE SECTION:**
  Move all component prop interfaces, hook options, and domain types to `src/types/{domain}.ts` (exported via `src/types/index.ts`). No interfaces or types should be declared inline in component files.

- **STRICT ARCHITECTURAL PLACEMENT:**
  Everything in the codebase MUST be defined strictly in its appropriate designated section without exception:
  - Types & Models → `src/types/{domain}.ts` (exported via `src/types/index.ts`)
  - Validation Schemas → `src/lib/schemas/{domain}.schema.ts`
  - Services & API Clients → `src/services/api/{domain}.service.ts`
  - Custom Hooks → `src/hooks/{domain-hook}.ts`
  - Constants & Static Config → `src/constants/{domain}.ts`
  - Decomposed UI Components → `src/components/{domain}/`
  - Pure Stateless Utilities → `src/utils/{utility}.ts`

- **STRICT SCOPE ENFORCEMENT:**
  NEVER introduce, create, or add any unrequested features, elements, icons, components, sections, or UI decorations unless explicitly requested.

- **ZERO `any` POLICY (Strict TypeScript):**
  `any` is strictly prohibited anywhere in the codebase. Always use explicit types from `@/types`. For unknown payloads, use `unknown` with explicit narrowing.

- **SERVICE/REPOSITORY ABSTRACTION:**
  UI components must never perform direct `fetch` calls or `localStorage` updates inline; always delegate through `src/services/api/*.service.ts` and manage server state in `src/hooks/*.ts` via **TanStack React Query** (`QueryProvider` in `src/components/shared/query-provider.tsx`, `QUERY_KEYS` in `src/constants/index.ts`).

- **EMAIL & STATEMENT UPLOADS (`.mbox`, `.csv`, & SCREENSHOTS — STRICT `File` ONLY, NO LOCAL BLOBS):**
  All ingestion uploads (`transaction_alerts.mbox`, `transaction_alerts_raw.csv`, structured bank statement `.csv`s, or `.png`/`.jpg`/`.webp` screenshots) must upload browser `File` objects via `FormData` to `POST /api/v1/ingestion`.
  - **Strict `File` Signatures:** Ingestion service upload methods must strictly accept browser `File` objects only.
  - **Zero Local `blob:` URLs in State or Payloads:** NEVER assign `URL.createObjectURL(file)` to state that gets submitted to the API or persisted.
  - **Upload State Guarding:** Validate extension (`.mbox`, `.csv`, `.png`, `.jpg`, `.jpeg`, `.webp`) and file size (`10 MB`) client-side, disable submit/upload buttons, and show loading state while uploads are in flight to prevent double-submission.

- **ARK TREASURY DOMAIN & DATA INTEGRITY RULES:**
  - **Estimated vs. Bank-Reported Balances:** Always display `Estimated Balance` (computed from opening balance + verified transactions) and `Bank-Reported Balance` (from email alerts) as distinct fields, with any reconciliation variance clearly surfaced.
  - **Supplied Test Inputs:** Account registry records (`Alpha Commodities / Bank A *1234`, `Horizon Trading / Bank B *5678`), opening balances (`21 Dec 2026 00:00 WAT`), liquidity floors, and large outgoing thresholds are user/test-configured inputs—never AI-inferred.
  - **Quarantine Isolation:** Never render quarantined exceptions (`DUPLICATE_OR_RESEND`, `FAILED_ATTEMPT`, `INCOMPLETE_OR_UNREADABLE`, `UNMAPPED_ACCOUNT`, `NON_TRANSACTION_NOTICE`) as posted ledger balances.
  - **Traceability:** Every verified transaction row and **Franca** (`/copilot`) citation must support inspecting the underlying `RawEmail` (headers + `text/plain` / sanitized `text/html`).

- **RESPONSIVE DESIGN:**
  Design layouts to be responsive across Mobile (`320px+`), Tablet (`768px+`), and Desktop (`1024px+`) breakpoints using Tailwind utilities (`sm:`, `md:`, `lg:`).

- **STRICT UI & COPY RULES:**
  - **No Gradients:** Never use `bg-gradient-*`, `linear-gradient`, or `radial-gradient`. Use solid colors only.
  - **No `animate-pulse` & No Idle Decorative Dots:** Never use `animate-pulse` or decorative indicator dots next to headings, badges, or buttons.
  - **No Pill/Eyebrow Badges:** Do not add pill/capsule/eyebrow badges unless explicitly instructed.
  - **Input Focus Reset:** Never add `focus:ring-*`, `focus:border-[#...]`, `focus:shadow-*`, `focus-within:ring-*`, or `focus-within:border-[#...]` to inputs, textareas, or selects. (Checkboxes and shadcn `<Button>` `focus-visible:ring-*` are exempt.)
  - **Need-to-Know Copywriting:** Never mention third-party service providers or internal plumbing in user-facing UI copy.

- **CURRENCY & TIMEZONE FORMATTING:**
  - Always use `formatCurrency(amount, "NGN")` from `src/utils/currency.ts` for uniform `₦` (`NGN`) formatting across dashboards, ledgers, alerts, and copilot views.
  - Always format transaction and email timestamps in **West Africa Time (`WAT / UTC+01:00`)** using `src/utils/date.ts`.

- **STEALTH LOGGING STANDARDS (MANDATORY):**
  Keep any client-side logging compact, single-line, and minimal; never clutter functions with verbose multi-line log objects.

---

# PRODUCTION LAUNCH & NEXT.JS STANDARDS

Follow these rules when building and preparing `client/` for production launch (see `docs/TODO_CLIENT_LAUNCH.md` for the full checklist):

- **Prefer Built-In Next.js Features:** Use Metadata API (`metadataBase`, `alternates.canonical`, unique titles < 60 chars, descriptions < 160 chars, OG/Twitter tags), `app/robots.ts` (`noindex` on private/internal treasury routes `/dashboard`, `/dashboard/*` and preview/staging deployments), `app/manifest.ts`, `next/image` with explicit dimensions/`sizes`, `next/font/local` (or self-hosted `@font-face`) for **Aeonik** and **Aeonik Fono**, `error.tsx`, `global-error.tsx`, `not-found.tsx`, `loading.tsx`, and `headers()` in `next.config.*` instead of adding extra libraries.
- **Server Components by Default:** Keep `"use client"` pushed down to interactive leaf components; avoid request waterfalls.
- **Stability & UX:** Every data screen must have skeleton loading (keeping the fixed navigation sidebar visible), useful empty states, and clear pop-up error notifications (`ToastProvider` + `toUserFriendlyError` + React Query global `QueryCache`/`MutationCache` error handlers — never render inline raw technical/DB errors); mark compulsory form `<label>`s with `*` (never in placeholders); forms must prevent double-submit and show toast feedback on success/failure; zero `console.log` or placeholder text.
- **Accessibility & Responsiveness:** One `<h1>` per page, `<label>` on all inputs, `aria-label` on icon-only buttons, keyboard-operable modals/drawers, `44px` mobile touch targets, `prefers-reduced-motion`, `dvh` instead of `100vh`, and zero horizontal scroll from `320px` up.
- **Security Headers & Secrets:** Configure `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` / `frame-ancestors`, `Permissions-Policy`, and `HSTS` in `next.config.*`; never leak secrets into the client bundle (`NEXT_PUBLIC_*` only for public API base URL); keep `client/.env.example` up to date.
- **Build Gate:** Run `npm run check`, `npm run type-check`, `npm run test`, and `npm run build` before launch.
