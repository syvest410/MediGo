# MediGo — Pre-launch Medical Logistics Pilot (Wiesbaden, Hessen)

MediGo is an early-stage software prototype for planning a one-person, regional B2B medical-logistics pilot based in Wiesbaden, Germany. It is **not currently evidence of an operating courier service, ADR authorisation, UN 3373/P650 compliance, validated cold-chain monitoring, or GDPR compliance**. Do not use this repository to accept, dispatch, track, or document real specimens until the production data store, identity controls, device evidence, transport procedures, insurance, and legal requirements have been independently implemented and verified.

The initial product scope is a controlled business-to-business pilot. Patient-facing tracking, automatic custody-event replay, simulated telemetry, and claims of certified transport capability are not launch features.

---

## Development data store

The local file-backed store is disabled by default and starts empty. No demo users, hospital/lab records, sample shipments, signatures, GPS points or temperature readings are seeded. For a deliberately isolated non-production developer environment only, set `MEDIGO_USE_LOCAL_DEV_STORE=true` to load and persist the local development file at `data/medigo_store.json`. Inspect any existing file before enabling it; it may contain old prototype/sample records. Never enable this flag in production or use the local file store for real shipment/customer records.

## Company profile, legal pages and pricing status

- `src/config/company.ts` is the single source for the real operator identity, business address and contact information. The actual operator name, legal form, registered office, contact details, tax status and any applicable registrations must be supplied from genuine business records. Wiesbaden is the planned pilot base, not an assumed registered address.
- The Impressum and privacy page are visibly marked as drafts. They are not a completed notice and must not be presented as legal compliance. For businesslike digital services, § 5 DDG requires the applicable provider details, including the actual name, establishment address and electronic contact details; extra fields apply only where relevant.
- The privacy draft does not claim that processor agreements, data locations, transfer safeguards, retention schedules or a GDPR legal basis have been verified. Confirm the actual deployment project, regions, subprocessors, logs, backups and contracts before accepting personal or health data.
- The client portal has no invented facilities, active contracts, sample invoices or live order acceptance. No customer prices are contractually active.

### Internal Wiesbaden pilot pricing model

The tariff calculator is a **cost-plus planning tool**, not a public tariff or binding quotation. It estimates a single direct B2B run from:
- total vehicle kilometres, including empty return/repositioning;
- total working time, including driving, pickup, waiting, handover and job-related admin;
- owner labour allocation, vehicle cost per kilometre, allocated monthly overhead, supplies and optional temperature-control allowance;
- risk reserve, target gross margin, minimum net price, and commercial express/weekend/holiday markups.

The code defaults are illustrative starting assumptions only: €35/hour owner labour allocation, €0.50/km vehicle running cost, €600 monthly fixed overhead, 40 billable jobs/month, €6 supplies/handling per job, €8 temperature-control allowance (when selected), 10% risk reserve, 15% target gross margin and a €75 net minimum charge. Replace these with actual cost quotes and observed pilot-route data before using them for any customer proposal. Markups are commercial assumptions, not statutory entitlements.

Public competitor prices are not included as a benchmark. Published offers are not like-for-like: they can differ in vehicle class, response time, route distance, waiting time, temperature control, cargo restrictions and insurance. Before setting a pilot rate, request at least three written quotations for the same defined route basket and service scope, and compare the included/excluded services. See `docs/PILOT-PRICING-ASSUMPTIONS.md` for the comparison checklist.

VAT is deliberately `UNCONFIRMED` in the calculator. Do not issue gross prices or invoices until the business's actual VAT treatment is confirmed. Standard taxable supplies are generally subject to 19% under § 12 UStG. For § 19 UStG, an ongoing business generally has a prior-year €25,000 threshold and current-year €100,000 threshold; for the year a business activity is commenced, the relevant limit is generally €25,000, not €100,000. Confirm total turnover, other business activity, eligibility and invoice wording with a tax adviser.

## Legal and privacy publication checklist

See [docs/COMPANY-LEGAL-PRIVACY-CHECKLIST.md](docs/COMPANY-LEGAL-PRIVACY-CHECKLIST.md) for the actual company records, DDG details, GDPR Articles 13/14 work, German B2B marketing rules and processor-verification tasks. It is an internal checklist, not a substitute for legal review.

## Pricing worksheet

See [docs/PILOT-PRICING-ASSUMPTIONS.md](docs/PILOT-PRICING-ASSUMPTIONS.md) for the internal cost-plus formula, the illustrative Wiesbaden direct-run example, the assumptions that must be replaced with actual costs, and the published price references. This is not a customer tariff or a binding quote. VAT remains unconfirmed by default.

## Recommended first commercial validation

The current research does **not** support launching another general laboratory courier in Wiesbaden: established operators already market scheduled routes, express direct runs and documented handovers across the region. The first opportunity to validate is a narrowly scoped local overflow/relief-route subcontract for an existing medical-logistics operator. This is a market hypothesis, not a confirmed contract or evidence of unmet demand.

See [docs/WIESBADEN-PILOT-OPPORTUNITY-RESEARCH.md](docs/WIESBADEN-PILOT-OPPORTUNITY-RESEARCH.md) for the competitor review, potential partner route, MVP scope, legal/operational gates and 30-day validation plan. Do not spend on a dedicated vehicle, cold-chain equipment or new platform features until an operator confirms a real paid need.

## Architecture & Technology Stack

- **Backend**: Express.js (Node.js runtime) with Helmet, cookie-based session management, and Zod input validation.
- **Frontend**: React 19 + Vite SPA, Tailwind CSS, Lucide icons, motion animations.
- **Persistence**: Supabase PostgreSQL as the authoritative production store; the server uses a server-only service credential and transactional SQL functions for shipment and audit writes.
- **Authentication**: Short-lived JWT access tokens held in client memory, paired with HTTP-only, SameSite=Strict rotating refresh-token cookies.
- **Offline custody replay**: Disabled. Legacy browser-queued entries are not automatically replayed; device attestation and conflict reconciliation are not yet implemented.

---

## Getting Started

### 1. Prerequisites
- Node.js >= 20.x
- npm or bun

### 2. Environment Configuration
Copy `.env.example` to `.env` and configure the mandatory variables:
```bash
cp .env.example .env
```

#### Required Variables:
| Variable | Description | Example / Safe Default |
| :--- | :--- | :--- |
| `JWT_SECRET` | Mandatory 32+ char secret for JWT HS256 tokens | `openssl rand -base64 48` |
| `APP_URL` | Canonical application origin for CSRF checks | `http://localhost:3000` |
| `ALLOWED_ORIGINS` | Comma-separated list of allowed origins | `http://localhost:3000,http://localhost:5173` |
| `NODE_ENV` | Runtime mode (`development`, `production`, `test`) | `development` |
| `DATABASE_URL` | PostgreSQL connection string (Prisma migrations) | `postgresql://...` |
| `SUPABASE_URL` | Supabase project endpoint | `https://xyz.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side elevated Supabase key | `eyJhb...` |

### 3. Install Dependencies
```bash
npm install
```

### 4. Database Setup & Migrations
To initialize the database schema in Supabase Postgres:
1. Review and apply `supabase-schema.sql` inside the Supabase SQL editor.
2. **Existing-project caution:** the migration is non-destructive and preserves existing rows. It removes new automatic demo seeding, but does not delete organizations/users/orders inserted by an earlier version of this schema. Review any existing facilities, accounts, retention policies and shipment records in your Supabase project before using the system. Keep real records; explicitly identify and remove only verified test data through a separate reviewed cleanup plan.
3. **Required existing-data review gate:** production login and reads of users, facilities and shipments stay blocked until the owner completes the review and sets `MEDIGO_EXISTING_DATA_REVIEWED=true` in the server/Vercel environment. Start with the Supabase Table Editor and review the `users`, `organizations` and `orders` tables. Separate the real operator account (if any) from earlier demo accounts, and distinguish real partner records from the previous named sample hospitals/laboratories. Review order rows and their payloads carefully; do not delete, export or share health data unnecessarily. Preserve genuine records. Remove only records that you have positively identified as test data, using a separate reviewed cleanup step. Review `retention_policies` independently; no generic retention period has been applied by this migration.
4. Only after the review is complete, set `MEDIGO_EXISTING_DATA_REVIEWED=true` in the server runtime. Without that flag the server deliberately refuses authentication and hides existing operational rows. Do not set it merely to make the dashboard load.
Optional Prisma client generation (only if you use the Prisma tooling):
```bash
npx prisma generate
```

### 5. One-time First Administrator Setup

The production database is intentionally not seeded with fictional users, clinics, laboratories or orders. After applying `supabase-schema.sql`, completing the existing-data review above, setting `MEDIGO_EXISTING_DATA_REVIEWED=true`, and configuring `SUPABASE_URL` plus a server-only `SUPABASE_SERVICE_ROLE_KEY`, create the first administrator from a trusted local shell:

```bash
MEDIGO_BOOTSTRAP_ADMIN_EMAIL="your-real-admin@example.de" \
MEDIGO_BOOTSTRAP_ADMIN_NAME="Your real name" \
MEDIGO_BOOTSTRAP_ADMIN_PASSWORD="$(openssl rand -base64 36)" \
npm run bootstrap:admin
```

The script refuses to run when an administrator already exists. If a genuine administrator exists, recover that account and rotate its credentials instead. If an older demo administrator row exists, remove it only after positively verifying that it is test data. The initial account is flagged to change its password at first login. Do not put the service-role key or bootstrap password in frontend variables, source control, or client-side configuration. Remove the bootstrap environment values after the one-time run.

### 6. Production shipment status

Production shipment creation, transition, custody, pre-trip and temperature endpoints are intentionally locked. They remain unavailable in production until the real-world operating model, carrier and sender responsibilities, insurance, transport procedures, sensor evidence and applicable legal controls have been independently reviewed and the code is explicitly changed through a reviewed release. A database connection alone does not authorise real specimen transport.

### 7. Running the Application
```bash
# Start development server (Express backend + Vite frontend)
npm run dev

# Run static TypeScript typecheck
npm run lint

# Run production build (compiles client bundle and server binary)
npm run build

# Start production server
npm start
```

### 8. Running Security & Regression Test Suites
The repository includes an automated security test suite covering authorization, IDOR, brute-force throttling, refresh token reuse and CSRF protection. Run it before release:
```bash
npm test
```
