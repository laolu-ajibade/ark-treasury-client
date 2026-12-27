# Ark Treasury — Technical Documentation

## 1. System Overview
**Ark Treasury** is a transaction ingestion, liquidity monitoring, exception quarantine, and grounded financial intelligence platform built for the Ark Capital Stage Two assessment (`200`-email synthetic Nigerian bank export, `NGN`, `WAT / UTC+01:00`, `21–31 Dec 2026`).

It consists of two **100% standalone, independently deployable** applications with zero shared runtime packages:
- **`server/` (`ark-treasury-api`):** Fastify v5 + `fastify-type-provider-zod` + Prisma v7 (`@prisma/adapter-pg` + `pg`) + PostgreSQL (`ark_treasury` schema) + Vitest + Biome.
- **`client/` (`ark-treasury-web`):** Next.js 15 App Router + React 19 + Tailwind CSS v4 + TanStack React Query v5 + Vitest + Biome.

### Architecture Rationale (Why Separate `client/` and `server/`)
- **Heavy Ingestion & DB Transactions:** Parsing `.mbox`/`.csv`/screenshots, running `prisma.$transaction` ledger recalculations, and rotating Gemini API keys fit a dedicated Fastify server cleanly without Next.js serverless function timeouts or connection-pool headaches.
- **Independent Deployment & Isolation:** `client/` deploys independently to Vercel (`https://ark-treasury-client.vercel.app`) and `server/` deploys independently to Render (`https://ark-treasury-api.onrender.com`) with zero shared runtime packages and isolated Biome, TypeScript, and Vitest verification gates.

---

## 2. Database Schema (`server/prisma/schema.prisma`)
Deployed to PostgreSQL under the isolated `ark_treasury` schema:
- **`User` & `RefreshToken`:** Email/password authentication (`bcryptjs` cost `10`) with email OTP verification, password reset tokens, short-lived JWT access tokens (`15m`), and rotating `SHA-256` hashed refresh tokens (`1d`).
- **`AccountRegistry`:** Monitored entities, `bankName`, `senderDomains`, `accountMask`, `aliases`, `NGN` currency, `openingBalance`, `openingBalanceAsOf` (`2026-12-21T00:00:00+01:00`), `liquidityFloor`, and `largeOutgoingThreshold`. Unique constraint on `(bankName, accountMask)`.
- **`IngestionBatch` & `RawEmail`:** Tracks `.mbox`, `.csv`, and screenshot uploads, file hashes, canonical `contentHash` (`SHA-256` unique), `messageId`, headers, `sentAtUtc`, `rawTextBody`, and `rawHtmlBody`.
- **`Transaction`:** Verified `CREDIT`/`DEBIT` records linked via `onDelete: Restrict` to `AccountRegistry`, `RawEmail`, and `IngestionBatch`. Stores `estimatedRunningBalance` separately from optional `bankReportedBalance`. Indexed on `(accountId, transactionTime, reference)`.
- **`ExceptionRecord`:** Quarantined emails categorized into `DUPLICATE_OR_RESEND`, `FAILED_ATTEMPT`, `INCOMPLETE_OR_UNREADABLE`, `UNMAPPED_ACCOUNT`, and `NON_TRANSACTION_NOTICE` (`OPEN` | `RESOLVED` | `DISMISSED`).
- **`RiskAlert`:** Deterministic `LOW_LIQUIDITY` (`CRITICAL`) and `LARGE_OUTGOING_TRANSFER` (`WARNING`) alerts with `OPEN`, `ACKNOWLEDGED`, and `RESOLVED` lifecycle tracking and `operatorNote` observations. Unique on `(accountId, transactionId, ruleType)`.
- **`AuditLog`:** Immutable trail for auth, account changes, ingestion batches, quarantine triage, and alert updates.

---

## 3. Backend Architecture, Security & Ingestion Pipeline (`server/`)

### Security & Request Lifecycle (`server/src/app.ts`)
- **HTTP Security Headers & CORS:** Configured via `@fastify/helmet` and `plugins/cors.ts` (explicit allowed origins).
- **Rate Limiting:** Global and route-level rate limiting via `@fastify/rate-limit` (`plugins/rateLimit.ts`) to protect auth, ingestion, and AI endpoints.
- **Schema Validation:** Every request body, query string, and param is validated at runtime with Zod via `fastify-type-provider-zod` (`validatorCompiler` / `serializerCompiler`).
- **Authentication & Access Control (`middlewares/auth.ts`):**
  - Passwords hashed with `bcryptjs` (cost `10`).
  - Access tokens verified via `@fastify/jwt`; refresh tokens stored as `SHA-256` hashes and rotated on use.
  - Sensitive credentials (`JWT_SECRET`, `DATABASE_URL`, `RESEND_API_KEY`, `GEMINI_KEY*`) are strictly environment-managed and never logged or returned to clients.
- **Multipart Upload Limits:** `@fastify/multipart` enforces `MAX_FILE_SIZE` and single-file uploads (`files: 1`).
- **Auditability:** All state-mutating operations (auth events, account threshold updates, ingestion batches, exception dismissals, alert acknowledgments/resolutions) write immutable `AuditLog` entries.

### Ingestion, Deduplication & Deterministic Ledger Pipeline
1. **Parsers (`server/src/lib/`):**
   - `mboxParser.ts`: Splits RFC-4155 `From ` boundaries, decodes `base64` / `quoted-printable` / `7bit` and `multipart/*` MIME payloads.
   - `csvParser.ts`: Parses `transaction_alerts_raw.csv` and structured bank statement CSVs (`Date, Account, Reference, Description, Debit, Credit, Balance`).
   - `htmlCleaner.ts`: Strips HTML tags/scripts/styles into normalized plain text while preserving `rawHtmlBody` for the Source Email Inspector.
   - `bankAlertExtractor.ts`: Extracts Bank A (`alerts@bank-a.example`) and Bank B (`notifications@bank-b.example`) fields, matching accounts via **both** sender/bank identity and masked suffix.
   - Screenshot OCR: Supports `.png`, `.jpg`, `.webp` alert screenshots via `generateWithGeminiImageFallback`.
2. **Cross-Format & Incremental Deduplication:**
   - `computeCanonicalEmailHash()` hashes `Message-ID` + normalized `(fromAddress, subject, sentAtUtc, rawTextBody)`. Uploading `.csv` after `.mbox` (or re-uploading) skips already-ingested emails (`skippedDuplicateCount`) with zero double-counting.
3. **Quarantine First (Zero Invented Data):**
   - Non-transaction notices, unsuccessful/failed attempts, `Fwd:`/`Re:` resends, missing/unreadable `NGN` amounts, and unmapped accounts (`*9999`, `**7777`) are quarantined in `ExceptionRecord` and never alter ledger balances.
4. **Chronological Ordering & Risk Engine (`ledger.service.ts`):**
   - Inside `prisma.$transaction`, verified transactions per account are sorted by `(transactionTime ASC, reference ASC, rawEmailId ASC)`.
   - `estimatedRunningBalance` is computed sequentially from `AccountRegistry.openingBalance`.
   - `LOW_LIQUIDITY` and `LARGE_OUTGOING_TRANSFER` alerts are upserted idempotently, and Resend email notifications (`risk_alert.pug`) are dispatched on breach.

### API Endpoints (`server/src/routes/index.ts`)
- `GET /api/health` — Database connectivity check
- `POST /api/v1/auth/{signup,verify-otp,resend-otp,login,refresh,logout,forgot-password,reset-password,change-password}`, `GET|PATCH /api/v1/auth/me`
- `GET|POST /api/v1/accounts`, `PATCH|DELETE /api/v1/accounts/:id`
- `POST /api/v1/ingestion/upload`, `GET /api/v1/ingestion/batches`
- `GET /api/v1/transactions/portfolio`, `GET /api/v1/transactions/ledger`, `GET /api/v1/transactions/account/:accountId`, `GET /api/v1/transactions/:id/source-email`
- `GET /api/v1/exceptions`, `POST /api/v1/exceptions/{dismiss,bulk-dismiss}`, `POST /api/v1/exceptions/:id/{dismiss,reprocess}`
- `GET /api/v1/alerts`, `POST /api/v1/alerts/:id/{acknowledge,resolve}`
- `GET /api/v1/intelligence/summary`, `POST /api/v1/intelligence/ask`
- `GET /api/v1/audit`

---

## 4. Frontend Architecture, State Management & Data Passing (`client/`)

### State Management
- **Server State (TanStack React Query v5 — `hooks/useTreasury.ts`):**
  - All backend data (portfolio summary, accounts, paginated ledgers, alerts, quarantine exceptions, audit logs, ingestion batches, Lumi AI summary) is fetched and cached via React Query using centralized `QUERY_KEYS`.
  - Paginated tables use `placeholderData: keepPreviousData` for smooth page/filter transitions without layout flicker.
  - Mutations (`uploadEmailExport`, `createAccount`, `updateAccount`, `acknowledgeAlert`, `resolveAlert`, `dismissException`, `bulkDismissExceptions`, `reprocessException`) invalidate dependent query keys automatically so dashboards, balances, and alert badges stay consistent.
- **Session & Auth State (`hooks/usePortalSession.ts` + `services/api/client.ts`):**
  - Auth tokens (`ACCESS_TOKEN`, `REFRESH_TOKEN`) and `USER` profile are stored in `localStorage` and synchronized across components via a custom `AUTH_SESSION_EVENT` (`ark_auth_session_updated`) and `storage` listener.
  - Protected portal routes redirect unauthenticated users to `/login` automatically.
- **Global UI & Error State (`components/shared/toast-provider.tsx`):**
  - `ToastProvider` manages deduplicated, auto-dismissing notifications and global `error`/`unhandledrejection` listeners.
  - `isExternalOrBenignBrowserError()` filters out mobile browser-injected scripts (e.g., iOS Brave/Firefox `__firefox__`, `window.ethereum`), extensions, and opaque `"Script error."` events so only real application errors surface to users.
- **Local & URL State:**
  - Table filters (search with debounce, direction, account status, date range, sort order, page), `SourceEmailDrawer` selection, and `?expanded=1` AI chat layout state are managed cleanly in React state / `useSearchParams`.

### Data Passing & API Client (`client/src/services/api/client.ts`)
- **Typed API Layer:** `treasury.service.ts` and `intelligence.service.ts` wrap `apiFetch()` with strict TypeScript DTOs (`client/src/types/`) and zero `any` types.
- **Single-Flight Token Refresh:** When an authenticated request returns `401`, `refreshAccessTokenSingleFlight()` coalesces concurrent refresh calls into a single `POST /api/v1/auth/refresh` request, updates tokens, and retries the original call; if refresh fails, it clears the session and redirects to `/login`.
- **File Uploads & Exports:** Ingestion uses `FormData` multipart uploads (`uploadEmailExport`), while ledgers support client-side CSV export and `/copilot` supports Print/Save-to-PDF executive reports.
- **Source Traceability:** Clicking any verified transaction row, AI citation pill, or quarantine item passes its ID to `SourceEmailDrawer`, which fetches `RawEmail` headers + body on demand for inspection.

---

## 5. Grounded AI Financial Intelligence — **Lumi** (`server/src/lib/geminiClient.ts` & `intelligence.service.ts`)
- **Multi-Key Rotation:** `getGeminiKeys()` loads `GEMINI_KEY` / `GEMINI_KEYS` (comma-separated) and `GEMINI_KEY_1`..`GEMINI_KEY_3`, strips quotes/whitespace, skips placeholders, and deduplicates while preserving order.
- **Automatic Failover:** `activeKeyIndex` prioritizes the last working key; on `429`, quota, auth, or transient errors, `generateWithGeminiFallback()` logs the redacted attempt and retries the next key.
- **Intent-Aware Deterministic PostgreSQL Fallback:** If no keys are configured or all keys fail, `buildDeterministicAnswer()` inspects the user's question (risk alerts/liquidity floor breaches, net cash flow & top counterparties, or general portfolio queries) and computes an accurate, cited answer directly from verified PostgreSQL records with `IntelligenceCitation` links.
- **Stampede Protection:** `getIntelligenceSummary()` uses a `60s` TTL cache with single-flight refresh (`refreshIntelligenceSummarySingleFlight`).

---

## 6. Local Development & Verification Commands
```bash
# Server
cd server
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run format && npm run check && npm run test && npm run build
npm run dev

# Client
cd client
npm install
npm run check && npm run type-check && npm run test && npm run build
npm run dev
```

---

## 7. Additional Opportunities Coverage (8 / 9 Implemented)
- [x] **Bank statement ingestion and reconciliation:** Supports `.mbox`, email-export `.csv`, structured bank statement `.csv` (`Date, Account, Reference, Description, Debit, Credit, Balance`), and bank alert screenshot OCR, with estimated vs. bank-reported balance variance tracking.
- [x] **Transaction categorisation by business activity:** Deterministic `categorizeBusinessActivity()` classifying verified transactions into `Sales & Receivables`, `Export Proceeds`, `Supplier & Inventory`, `Logistics & Freight`, `Payroll & Operations`, `Loan & Financing`, `Tax & Statutory`, `Inter-Account / Capital`, and `General Treasury` in `LedgerTable` and CSV exports.
- [x] **Counterparty analysis:** Top inflow and outflow counterparties (transaction counts and totals) inside **Lumi** (`/copilot`).
- [x] **Adaptive anomaly detection:** Statistical debit spike detection (`> 2σ` and `≥ 2×` account baseline average) with clickable `SourceEmailDrawer` traceability in **Lumi** (`/copilot`).
- [x] **Cash flow forecasting:** Rolling 7-day and 30-day net cash flow projections and 30-day estimated closing balance in **Lumi** (`/copilot`).
- [x] **Loan repayment monitoring:** Tracks verified `Loan & Financing` transactions (`totalRepaid`, `repaymentCount`, latest timestamp, and clickable entries) in **Lumi** (`/copilot`).
- [x] **Automated email or in-app risk notifications:** In-app **Risk Alerts** (`/alerts`) plus automated Resend email alerts (`risk_alert.pug`) on `LOW_LIQUIDITY` and `LARGE_OUTGOING_TRANSFER`.
- [x] **Exportable financial intelligence reports:** Print/Save-to-PDF executive briefing on **Lumi** (`/copilot`), plus CSV ledger exports on **All Ledgers** and **Account Ledger**.
- [ ] **Automated email inbox integration:** Intentionally deferred to v2 (see Section 8 below).

---

## 8. Known Limitations, Production Considerations & Future Enhancements
- **Known Limitations:**
  - Single-currency focus (`NGN`) normalized to `WAT (UTC+01:00)`; multi-currency FX conversion is out of scope for v1.
  - Ingestion is file/screenshot upload-based (`.mbox`, `.csv`, `.png/.jpg/.webp`); direct live IMAP/Gmail webhook polling is not enabled in v1.
  - `INCOMPLETE_OR_UNREADABLE` emails are strictly quarantined rather than manually edited in v1 to preserve Stage Two data integrity.
- **Production Deployment & Scalability Considerations:**
  - **Independent Deployability:** `client/` (Next.js) and `server/` (Fastify API) have zero shared runtime dependencies and scale independently behind a CDN/edge proxy and stateless API containers.
  - **Database & Concurrency:** PostgreSQL (`ark_treasury` schema) handles indexed pagination (`skip`/`take`), atomic `prisma.$transaction` batch ingestion + balance recalculation, and single-flight stampede protection on AI summary refreshes.
  - **Background Processing & Queues:** Use `pg-boss` (PostgreSQL-native job queue via `SKIP LOCKED`, zero extra infrastructure) or `BullMQ`/Redis to offload heavy batch parsing, Gemini OCR/LLM calls, and scheduled inbox polling with retries and dead-letter queues.
  - **Security & Observability:** Enforce TLS, rotated JWT/Resend/Gemini secrets via a secret manager, structured pino logs, and automated database backups with point-in-time recovery.
- **Planned Future Enhancements — Automated Email Inbox Integration:**
  - **Why deferred from v1:** Per Section 4.A of the assessment, direct provider integration is optional; live Gmail/Outlook OAuth requires Google/Microsoft consent-screen verification, and inbound webhooks require public MX DNS configuration—neither of which evaluators can test against the supplied fictional `bank-a.example` / `bank-b.example` exports.
  - **How we will implement it in v2:**
    1. **Inbound Forwarding Webhook:** Assign each workspace a dedicated inbound address (`alerts-<orgId>@inbound.arktreasury.example` via Resend Inbound / Postmark) and expose an HMAC-verified `POST /api/v1/ingestion/webhook` endpoint.
    2. **PostgreSQL Job Queue (`pg-boss`):** Enqueue incoming webhook payloads (`boss.send("ingest-email", ...)`) for immediate `202 Accepted` responses and schedule recurring IMAP/Gmail/Microsoft Graph polling (`boss.schedule("poll-inboxes", "*/2 * * * *")`) using encrypted OAuth refresh tokens.
    3. **Zero-Duplication Pipeline Reuse:** Normalize each incoming message into `ParsedRawEmailInput` and pass it into the existing `extractBankAlertFields()` → SHA-256 canonical hash deduplication → `prisma.$transaction` → `recalculateAccountLedger()` → risk alert pipeline so live emails and manual `.mbox`/`.csv` backups never double-count.
- **Planned Future Enhancements — Controlled Manual Override for `INCOMPLETE_OR_UNREADABLE` Exceptions (with Maker-Checker Approval):**
  - Currently, `INCOMPLETE_OR_UNREADABLE` emails can only be dismissed (`Confirm & dismiss`) because the ingestion pipeline strictly enforces Stage Two data integrity—never inventing or guessing missing `amount`, `direction`, or `reference` values.
  - In a future iteration, operators could submit missing transaction fields (Account, Amount, Direction, Reference, Counterparty, Transaction Time in WAT) directly from the **Source Email & Triage** panel, routed through a **two-person maker-checker approval** workflow, full duplicate-reference validation, chronological running-balance recalculation, risk-alert evaluation, and an immutable `MANUAL_OVERRIDE` audit log entry linked to the original `RawEmail`.
- **Planned Future Enhancements — Persistent Lumi AI Chat History:**
  - Currently, **Lumi** (`/copilot`) maintains conversation turns in client-side session state, and clicking **New chat** or refreshing resets the thread.
  - In a future iteration, chat sessions and message turns (including linked `IntelligenceCitation` references and `sourceMode`) can be persisted in PostgreSQL per user/organization so monitoring officers can revisit past investigations, resume multi-turn threads across sessions, and audit historical AI briefings.
- **Planned Future Enhancements — Bank Logos Alongside Bank Names:**
  - Currently, monitored accounts display the institution's `bankName` and masked suffix (`*1234`, `*5678`) in plain typography.
  - In a future iteration, each registered bank (e.g., Wema Bank, Stanbic Bank, and custom Nigerian/international banks) can be paired with an official or verified bank logo mark (`bankLogoUrl` or local SVG registry keyed by bank/CBN code) across **Monitored accounts**, **Account Registry**, and **Ledger** rows for faster visual scanning.
- **Planned Future Enhancements — In-App Notification Center:**
  - Currently, the header displays a dormant notification bell badge (`1`) between the import action and profile menu as a visual placeholder, while risk alerts are surfaced on `/alerts` and via consolidated Resend emails.
  - In a future iteration, clicking the bell will open a live in-app notification popover backed by a persistent `Notification` table and Server-Sent Events (SSE) / React Query polling, showing unread risk alerts, completed ingestion batches, and quarantine summaries with mark-as-read and deep-link navigation.
