# Ark Treasury

**Ark Treasury** is a transaction ingestion, liquidity monitoring, and financial intelligence platform for Nigerian corporate bank alert exports (`.mbox`, `.csv`, and email screenshots) in **NGN** and **WAT (`UTC+01:00`)**.

It turns unordered plain-text and HTML bank alert emails into a verified, chronological ledger:
- **Email Ingestion & Quarantine:** Parses `.mbox`, `.csv`, and screenshot uploads, prevents double-counting, and isolates duplicates, failed attempts, incomplete amounts, unmapped accounts, and maintenance notices in a Quarantine Queue with full raw-email traceability.
- **Deterministic Running Balances:** Sorts posted transactions chronologically (`transactionTime`, `reference`, `rawEmailId`) and computes estimated running balances from configured opening balances while keeping bank-reported balances separate.
- **Risk Alerts:** Flags `LOW_LIQUIDITY` (balance below floor) and `LARGE_OUTGOING_TRANSFER` (debit above threshold) in the dashboard and via email notifications.
- **AI Financial Intelligence:** Answers cash-flow and counterparty questions grounded in verified PostgreSQL records with transaction citations (using Gemini with key rotation and deterministic fallback).

---

## Live Deployment

- **Web App (Vercel):** https://ark-treasury-client.vercel.app
- **API Server (Render):** https://ark-treasury-api.onrender.com

For production on Vercel, set:
- `NEXT_PUBLIC_API_BASE_URL="https://ark-treasury-api.onrender.com"`
- `NEXT_PUBLIC_APP_URL="https://ark-treasury-client.vercel.app"`

---

## Architecture

`client/` and `server/` are **100% standalone, independently deployable** projects:
- **`client/`** (`ark-treasury-web`): Next.js 15 App Router, React 19, Tailwind CSS v4, TanStack React Query v5.
- **`server/`** (`ark-treasury-api`): Fastify v5, Prisma v7, PostgreSQL, Zod, Resend + Pug email templates, Gemini SDK.

---

## Prerequisites

- **Node.js** 20+
- **PostgreSQL** 15+ running locally (or a hosted PostgreSQL connection string)

---

## Client Setup (`client/`)

Open a new terminal from the repository root:

```bash
cd client
npm install
cp .env.example .env.local
```

Ensure `NEXT_PUBLIC_API_BASE_URL="http://localhost:4000"` is set in `client/.env.local`, then start the frontend:

```bash
npm run dev
```

The web app runs at `http://localhost:3000`.

---

## Demo Operator Credentials

- **Email:** `operator@arktreasury.example`
- **Password:** `ArkTreasury2026!`

Pre-seeded accounts (as of `21 Dec 2026 00:00 WAT`):
- **Alpha Commodities (`Bank A *1234`)** — Opening `₦8,000,000`, Floor `₦2,000,000`, Large Outgoing `₦5,000,000`
- **Horizon Trading (`Bank B *5678`)** — Opening `₦15,000,000`, Floor `₦5,000,000`, Large Outgoing `₦10,000,000`

See [docs/TEST_CREDENTIALS.md](docs/TEST_CREDENTIALS.md) and [USER_STORY_GUIDE.md](USER_STORY_GUIDE.md) for more details.

---

## Verification

```bash
# Client
cd client && npm run check && npm run type-check && npm run test && npm run build
```
