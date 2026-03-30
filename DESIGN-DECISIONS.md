<!--
SPDX-License-Identifier: GPL-3.0-or-later
Copyright (C) 2026 Brighter Sight Inc.
Contact: info@brightersight.ca
-->

# Can-Sell — Design decisions log

Architectural and product decisions are recorded here in **ADR** (Architecture Decision Record) style: **context**, **decision**, **consequences**. Supersedes earlier entries by date when noted.

**Related:** [Vision.md](./Vision.md), [requirements.md](./requirements.md), [implementation-plan.md](./implementation-plan.md).

---

## ADR-001 — Web-first delivery (no native apps in MVP)

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** The product must ship quickly and reach phones without app-store overhead.

**Decision:** Deliver a **single responsive web application**. Use **mobile browsers** with **camera** (`getUserMedia`) and **geolocation** APIs. Optional **PWA** later. **Native Android/iOS apps** are explicitly out of scope until the web product validates the model.

**Consequences:** SEO and shareable URLs are first-class; permission UX must handle deny-paths; no app-store compliance work in MVP.

---

## ADR-002 — AI assists identification, features, and copy; humans approve

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** Sellers need help cataloging items; buyers need trust.

**Decision:** Use **vision + LLM** (or equivalent) to propose **item/category**, **salient features**, and **listing copy**. **Nothing is published without seller review and edit** where required by policy.

**Consequences:** Async jobs, rate limits, provider abstraction, and clear UI that AI is fallible.

---

## ADR-003 — Catalog limit: 255 active listings per seller

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** Scope control for UX and operations.

**Decision:** Enforce **up to 255** active listings per seller (exact definition of *active*—draft vs live—tracked in product/requirements).

**Consequences:** Server-side enforcement and UI counters.

---

## ADR-004 — Banana for scale reference object

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** Buyers need size confidence without a ruler in every photo.

**Decision:** Optional **banana-in-frame** flow with **known reference length** (configurable) and **computer vision** to estimate **approximate dimensions**, with **disclaimer** and **manual override**.

**Consequences:** CV pipeline, calibration edge cases, and liability copy.

---

## ADR-005 — Room preview: 2D overlay first

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** “How will this look in my room?” helps buyers; web must stay feasible.

**Decision:** Implement **2D room photo + scaled overlay** using listing dimensions when available. **WebXR / AR** is a later consideration.

**Consequences:** Strong dependency on dimension quality (including banana flow); clear expectation-setting in UI.

---

## ADR-006 — Similar sales: same final price (and bands)

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** Price confidence for buyers and pricing guidance for sellers.

**Decision:** Persist **final sale price** on closed auctions and expose **similar sales** (same price or **price band**, optional category), with **privacy** (no unnecessary PII).

**Consequences:** Query indexes, cold-start behavior, and minimum data before showing the widget.

---

## ADR-007 — Auction model: eBay-like timed auctions (core)

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** Competitive buying and seller liquidity.

**Decision:** Support **timed auctions**, **minimum bid increments**, **proxy/max bids** (per spec), optional **reserve** and **buy-now** where policy allows, **watchlists**, **outbid notifications**, and order lifecycle through payment/pickup (MVP depth TBD).

**Consequences:** Correctness and idempotency for bids; time synchronization; audit trail.

---

## ADR-008 — Stack: Next.js + TypeScript + Prisma + PostgreSQL (SQLite for local dev)

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** [implementation-plan.md](./implementation-plan.md) calls for a TypeScript web app, API-first backend, relational DB, and object storage for images.

**Decision:**

- **Framework:** **Next.js** (App Router) for the responsive UI, **server actions / route handlers** for API, and **SSR/SSG** where useful for SEO.
- **Language:** **TypeScript** everywhere.
- **ORM:** **Prisma** for schema and migrations.
- **Database:** **PostgreSQL** in production/staging; **SQLite** acceptable for **local development** to reduce setup friction (swap via `DATABASE_URL`).
- **Styling:** **Tailwind CSS** (default from create-next-app).
- **Image storage:** **Local filesystem** or **S3-compatible** storage behind an abstraction in a later iteration; MVP may use local `public/uploads` or DB blobs only for prototyping—**to be refined** when persistence is wired.

**Consequences:** One deployable app early; migrate storage to object storage before production scale.

---

## ADR-009 — Prisma 6.x (not 7) for initial development

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** Prisma 7 introduced a new configuration model (e.g. datasource URL moved out of `schema.prisma`), which complicates the default CLI and migrate workflow during bootstrap.

**Decision:** Pin **Prisma and `@prisma/client` to 6.x** until we intentionally adopt Prisma 7’s client and migrate configuration.

**Consequences:** Classic `schema.prisma` with `url = env("DATABASE_URL")`; standard `prisma migrate dev` and `generate`. Upgrade path documented in Prisma’s major-version guide.

---

## ADR-010 — Licensing: GPL-3.0-or-later and Brighter Sight Inc. copyright

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** The codebase should be **open** under a copyleft license and carry consistent **attribution**.

**Decision:** License the project under the **GNU General Public License v3.0 or later** (`GPL-3.0-or-later`). The full license text is in the repository root [`LICENSE`](./LICENSE). Source files carry an **SPDX** line and **copyright Brighter Sight Inc.** with contact **info@brightersight.ca**. A short [`COPYRIGHT.md`](./COPYRIGHT.md) summarizes ownership and license.

**Consequences:** Derivatives must comply with GPL; third-party code (e.g. unmodified GPL text in `LICENSE`) remains under its original terms.

---

## ADR-011 — Authentication: Auth.js (NextAuth v5) with email/password

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** [requirements.md](./requirements.md) A-01 requires registration and authentication; mechanism was left open.

**Decision:** Use **Auth.js / NextAuth v5** (beta) with the **Credentials** provider, **bcrypt** password hashes in `User.passwordHash`, and **JWT sessions** (no Prisma `Session` table). Register via `POST /api/auth/register`.

**Consequences:** Requires `AUTH_SECRET` (and compatible env) in every environment; OAuth providers can be added later without discarding the user model.

---

## ADR-012 — Meaning of “active” for the 255 listing cap (L-02)

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** Requirements left the definition of *active* open.

**Decision:** **Active listings** = status **`DRAFT` or `LIVE`**. **`ENDED` does not count** toward the 255 cap. Enforcement is in API (`POST /api/listings`) and dashboard UI.

**Consequences:** Aligns with seller workflow (drafts consume cap) and matches tests in `web/tests/unit/lib/listings.test.ts`. Update [requirements.md](./requirements.md) formally if product prefers “live only.”

---

## ADR-013 — Auction MVP scope (deviation from full ADR-007)

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** ADR-007 describes proxy bids, outbid notifications, and integrated payments.

**Decision (MVP):** Implement **timed auctions**, **minimum bid increments**, **reserve** (no winner / no sale price if high bid &lt; reserve), **watchlist** API, **final sale price** on close for similar sales, and **manual payment/pickup** copy (no PSP). **Proxy/max bids** and **email outbid notifications** are **not** implemented yet.

**Consequences:** Smaller scope than the vision doc; track as follow-ups. [test-plan.md](./test-plan.md) maps tests to what exists today.

---

## ADR-014 — Automated tests: Vitest + Playwright

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** [test-plan.md](./test-plan.md) names Jest/Vitest and Playwright as examples.

**Decision:** Use **Vitest** for **unit** tests under **`web/tests/unit/`** (`lib/` and `components/` subfolders) and **Playwright** for **E2E** (`web/e2e`). CI/local should run `npm test` and `npm run test:e2e` from `web/` (Playwright installs browsers on first run).

**Consequences:** `next.config.ts` sets `allowedDevOrigins` for Playwright against `next dev` on `127.0.0.1`.

---

## ADR-015 — Git hooks before push (Husky)

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2026-03-30 |

**Context:** Catch regressions before code reaches GitHub; align local checks with CI expectations.

**Decision:** Use **[Husky](https://typicode.github.io/husky/)** at the **repository root** with **`pre-push`** running (from `web/`): **`npm test`** → **`npm run lint`** → **`npm run build`**. Root `package.json` includes `"prepare": "husky"` so teammates get hooks after `npm install`. Script **`npm run prepush`** runs the same commands without pushing (for manual verification).

**Bypass (emergency only):** `HUSKY=0 git push` or `git push --no-verify` (document in team policy; avoid routine use).

**Not in pre-push:** Playwright E2E (too slow for every push—run in CI or `npm run test:e2e` before releases).

**Consequences:** Root `package-lock.json` + `node_modules/` (gitignored); `web/next.config.ts` sets `turbopack.root` so Next.js does not treat the parent lockfile as the app root.

---

## Index

| ID | Title |
|----|--------|
| ADR-001 | Web-first delivery |
| ADR-002 | AI assists; human approval |
| ADR-003 | 255 listing cap |
| ADR-004 | Banana for scale |
| ADR-005 | Room preview 2D first |
| ADR-006 | Similar sales |
| ADR-007 | Timed auctions core |
| ADR-008 | Next.js stack |
| ADR-009 | Prisma 6.x pin |
| ADR-010 | GPL + copyright |
| ADR-011 | NextAuth credentials |
| ADR-012 | Active = DRAFT+LIVE |
| ADR-013 | Auction MVP scope |
| ADR-014 | Vitest + Playwright |
| ADR-015 | Husky pre-push |

---

## Document control

| Version | Date | Notes |
|---------|------|--------|
| 1.3 | 2026-03-30 | ADR-015 Husky pre-push |
| 1.2 | 2026-03-30 | ADR-010–014: license, auth, cap definition, auction MVP, tests |
| 1.1 | 2026-03-30 | ADR-009 Prisma 6 pin |
| 1.0 | 2026-03-30 | Initial log + ADR-008 stack decision |
