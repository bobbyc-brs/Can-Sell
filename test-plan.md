<!--
SPDX-License-Identifier: GPL-3.0-or-later
Copyright (C) 2026 Brighter Sight Inc.
Contact: info@brightersight.ca
-->

# Can-Sell — Test Plan

This document defines **what** to test and **how** it maps to [requirements.md](./requirements.md). It complements [implementation-plan.md](./implementation-plan.md). Execution details (exact frameworks) are chosen per repo stack.

---

## 1. Objectives

- Prove **Must** requirements before release.
- Prevent regressions on **auctions**, **money**, **auth**, and **data integrity**.
- Validate **AI human-in-the-loop** and **disclaimers** for banana and room preview.

---

## 2. Test levels

| Level | Scope | Typical tooling |
|-------|--------|-----------------|
| **Unit** | Pure functions, bid increment math, state transitions, validators | **Vitest** (`web/npm test`) |
| **Integration** | API + DB; image upload to fake storage; auth middleware | Vitest + Prisma test DB (expand as needed) |
| **End-to-end (E2E)** | Critical user journeys in browser | **Playwright** (`web/npm run test:e2e`) |

**Implemented:** Vitest unit tests under **`web/tests/unit/`** (`lib/` for pure functions, `components/` for React); Playwright smoke tests under `web/e2e/`. See [DESIGN-DECISIONS.md](./DESIGN-DECISIONS.md) ADR-014.
| **Manual / exploratory** | UX, camera on real devices, geolocation prompts | Devices + staging |

---

## 3. Environment matrix

| Environment | Purpose |
|-------------|---------|
| **Local** | Fast feedback; mocked external AI/payment where needed |
| **CI** | Unit + integration on every PR; smoke E2E on main |
| **Staging** | HTTPS, realistic config; full E2E before release |

**Browser coverage (E2E):** at least **Chromium** + one **mobile WebKit** profile. **Geolocation** and **camera** tests MAY be manual on staging ([P-03](./requirements.md), [P-04](./requirements.md)).

---

## 4. Requirement-to-test mapping

### 4.1 Platform (P-*)

| Req ID | Test focus | Level |
|--------|------------|-------|
| P-01 | Layout breakpoints; touch targets on narrow viewport | E2E, Manual |
| P-02 | No mixed content; TLS only in staging/prod | Integration, Config |
| P-03 | File upload success; camera path smoke on supported browser | E2E, Manual |
| P-04 | Permission denied → feature degrades; allowed → coords used | Manual, Integration |
| P-05 | Install optional; app works without | Manual |
| P-06 | No native app artifacts in web repo | Review |

### 4.2 Auth (A-*)

| Req ID | Test focus | Level |
|--------|------------|-------|
| A-01 | Register, login, invalid credentials | Integration, E2E |
| A-02 | Seller-only routes blocked for buyer-only; dual role | Integration, E2E |
| A-03 | Session expiry behavior | Integration |

### 4.3 Listings (L-*)

| Req ID | Test focus | Level |
|--------|------------|-------|
| L-01 | CRUD draft; delete removes data per policy | Integration, E2E |
| L-02 | 256th active listing rejected server-side | Integration |
| L-03 | Image limits enforced; corrupt file handling | Integration |
| L-04 | Required fields on publish | Unit, Integration |
| L-05 | State transitions only valid paths | Unit, Integration |
| L-06 | Notifications if implemented | Integration, E2E |

### 4.4 AI (AI-*)

| Req ID | Test focus | Level |
|--------|------------|-------|
| AI-01 | Mock provider returns structured suggestions | Integration |
| AI-02 | Unedited AI text not published without explicit confirm | E2E |
| AI-03 | Rate limit returns 429; blocked content rejected | Integration |
| AI-04 | UI shows seller responsibility / no AI warranty | Manual, E2E |

### 4.5 Commerce / auctions (C-*)

| Req ID | Test focus | Level |
|--------|------------|-------|
| C-01 | Auction ends at configured time; no bids after end | Integration |
| C-02 | Bid below min rejected; proxy bid rules (per spec) | Unit, Integration |
| C-03 | Reserve: no winner if not met; UI matches | Integration, E2E |
| C-04 | Buy-now / fixed price if in scope | Integration, E2E |
| C-05 | Watchlist add/remove | E2E |
| C-06 | Outbid notification (mock email provider) | Integration |
| C-07 | Payment flow per MVP (manual or integrated) | E2E, Manual |
| C-08 | Sold price persisted and matches winning bid | Integration |

### 4.6 Banana (B-*)

| Req ID | Test focus | Level |
|--------|------------|-------|
| B-01 | Optional flow; no forced banana | E2E |
| B-02 | Known fixture image → expected dimension range (tolerance) | Integration, Unit |
| B-03 | Disclaimer visible on listing | E2E |
| B-04 | Manual override wins over estimate | Integration, E2E |

### 4.7 Room preview (R-*)

| Req ID | Test focus | Level |
|--------|------------|-------|
| R-01 | Overlay renders with dimensions; without dimensions → R-03 | E2E |
| R-02 | Expectation copy present | E2E |
| R-03 | Missing dimensions: disabled or message | E2E |

### 4.8 Similar sales (S-*)

| Req ID | Test focus | Level |
|--------|------------|-------|
| S-01 | Query returns same-price sold items; band works | Integration |
| S-02 | No PII leakage in API response | Integration, Security review |
| S-03 | Empty state / cold-start message | E2E |

### 4.9 Discovery (D-*)

| Req ID | Test focus | Level |
|--------|------------|-------|
| D-01 | Public search without login | E2E |
| D-02 | Meta tags / OG on listing page | Integration, E2E |
| D-03 | Structured data if implemented | Integration |

### 4.10 Non-functional (N-*)

| Req ID | Test focus | Level |
|--------|------------|-------|
| N-01 | Uptime monitoring (staging/prod) | Ops |
| N-02 | p95 budget on key routes | Load test (staging) |
| N-03 | AuthZ: cannot read others’ drafts; OWASP spot checks | Integration, Security |
| N-04 | Privacy: geo not stored without consent | Integration |
| N-05 | a11y: axe on main flows | E2E a11y, Manual |
| N-06 | Errors reach tracker; logs structured | Integration |
| N-07 | Backup restore drill | Ops |

### 4.11 Compliance (G-*)

| Req ID | Test focus | Level |
|--------|------------|-------|
| G-01 | Legal sign-off checklist before prod | Process |
| G-02 | Report link or flow if implemented | E2E |

---

## 5. Critical E2E scenarios (minimum)

1. **Seller happy path:** register → create draft → upload image → publish listing → auction live.
2. **Buyer happy path:** browse → open listing → place bid → (win) see outcome.
3. **Cap enforcement:** seller with 255 listings cannot add another ([L-02](./requirements.md)).
4. **Auction integrity:** second-highest bid scenario; closing time respected ([C-01](./requirements.md)).
5. **AI path:** suggestions appear → user edits → publish ([AI-02](./requirements.md)).
6. **Banana path:** optional estimate + disclaimer + override ([B-03](./requirements.md), [B-04](./requirements.md)).
7. **Similar sales:** at least two sold records → UI shows matches ([S-01](./requirements.md)).
8. **Room preview:** dimensions present → preview works; absent → graceful ([R-03](./requirements.md)).

---

## 6. Test data

- **Fixtures:** synthetic images (small PNG/JPEG); optional golden **banana** image for CV tests.
- **Seeding:** script to create users, listings, closed auctions with **known final prices** for similar-sales tests.
- **PII:** fake names/emails only in non-prod.

---

## 7. Regression and release gates

| Gate | Before merge to main | Before production deploy |
|------|----------------------|---------------------------|
| Unit + integration | Required (CI green) | Required |
| E2E smoke | Required | Required full suite |
| Security quick scan | — | Dependency audit + spot check |
| Manual | — | Camera/geo on one real device; copy review for disclaimers |

---

## 8. Traceability summary

| Document | Traceability |
|----------|----------------|
| [requirements.md](./requirements.md) | Req IDs (P-, A-, L-, …) |
| This file | §4 tables + §5 scenarios |
| [implementation-plan.md](./implementation-plan.md) | Phases inform E2E ordering |

---

## Document control

| Version | Date | Notes |
|---------|------|--------|
| 1.0 | 2026-03-30 | Initial test plan |
