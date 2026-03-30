<!--
SPDX-License-Identifier: GPL-3.0-or-later
Copyright (C) 2026 Brighter Sight Inc.
Contact: info@brightersight.ca
-->

# Can-Sell — Implementation Plan

This plan translates [Vision.md](./Vision.md) and [requirements.md](./requirements.md) into **phased delivery**, **architecture direction**, and **milestones**. Tech choices below are **defaults**—swap after a formal stack decision.

---

## 1. Goals and constraints

- **Single responsive web app**; phone users rely on mobile browsers (camera, geolocation).
- **MVP first:** auth, listings with cap, images, basic timed auctions, then AI, banana, similar sales, room preview—in that rough order (see §4).
- **API-first** so future native clients could reuse backends without rework.

---

## 2. High-level architecture

```
[Browser: SPA or SSR framework]
        │  HTTPS
        ▼
[API layer] ──► [Auth provider / sessions]
        │
        ├──► [Relational DB] — users, listings, auctions, bids, orders, sold prices
        ├──► [Object storage] — listing images, room preview temp assets (optional TTL)
        ├──► [Job queue] — AI calls, image processing, emails (recommended)
        └──► [External] — AI vision/LLM, email, payment provider (when integrated)
```

- **Frontend:** TypeScript, **Next.js 16** (App Router) + **Tailwind CSS** + **SSR** for SEO ([D-02](./requirements.md)).
- **Backend:** **Same Next.js app** — **Route Handlers** under `web/src/app/api/**` (no separate `apps/api` service in this repo yet). Split services only when metrics justify.
- **Database:** PostgreSQL (or equivalent) for relational integrity (bids, auction state, sold prices for [S-01](./requirements.md)).
- **Images:** S3-compatible object storage; CDN in front for public listing images.
- **Secrets:** Environment-based; no secrets in repo.

---

## 3. Cross-cutting decisions (early)

| Topic | Decision / action |
|-------|-------------------|
| **Money** | Currency model (single currency MVP?); store amounts in minor units; audit bid history. |
| **Time** | Store UTC; display with user/sale timezone; document auction end semantics ([C-01](./requirements.md)). |
| **Idempotency** | Bid placement and payment webhooks MUST be idempotent. |
| **AI** | Provider abstraction; timeouts, fallbacks when AI unavailable; log prompts/responses per retention policy ([AI-03](./requirements.md)). |
| **Banana** | Tunable `REFERENCE_LENGTH_CM`; pluggable detector (custom model vs. API) behind an interface ([B-02](./requirements.md)). |

---

## 4. Phased roadmap

### Phase 0 — Project bootstrap (week 1)

- Repository layout: `apps/web`, `apps/api` (or `src/`), infra as code placeholder.
- CI: lint, typecheck, unit tests on PR.
- Staging environment with HTTPS ([P-02](./requirements.md)).
- **Exit:** empty app deploys; health check endpoint.

### Phase 1 — Foundation ([P-01](./requirements.md), [A-01](./requirements.md)–[A-02](./requirements.md), [L-01](./requirements.md)–[L-05](./requirements.md))

- **Auth:** registration, login, session/JWT; role flags buyer/seller.
- **Listings:** CRUD draft/live/ended; **255 cap** enforced server-side ([L-02](./requirements.md)).
- **Images:** upload, resize/variants, attach to listing ([L-03](./requirements.md)).
- **Web UI:** responsive layout; listing create/edit; file + camera upload path ([P-03](./requirements.md)).
- **Geo (optional in MVP):** prompt for location permission on pages that need it ([P-04](./requirements.md)).
- **Exit:** seller can publish a listing with photos; no auction yet.

### Phase 2 — Auction core ([C-01](./requirements.md)–[C-03](./requirements.md), [C-08](./requirements.md), [D-01](./requirements.md))

- Auction schedule, current price, min bid, bid placement.
- Proxy/max bid if included in MVP scope ([C-02](./requirements.md)).
- Reserve behavior ([C-03](./requirements.md)).
- Public catalog + search ([D-01](./requirements.md)).
- Persist **final sale price** on close ([C-08](./requirements.md)).
- **Exit:** end-to-end bid on a listing; winner and sold price recorded.

### Phase 3 — AI layer ([AI-01](./requirements.md)–[AI-03](./requirements.md))

- Async job: images → suggestions (category, features, title, description).
- Review UI: accept/edit/reject before publish ([AI-02](./requirements.md)).
- Rate limits and content filters ([AI-03](./requirements.md)).
- **Exit:** new listing can be AI-assisted with mandatory human review.

### Phase 4 — Banana for scale ([B-01](./requirements.md)–[B-04](./requirements.md))

- Optional capture mode; server-side or worker-side CV pipeline.
- Store estimated dimensions + manual override ([B-04](./requirements.md)).
- Listing detail shows disclaimer ([B-03](./requirements.md)).
- **Exit:** dimension fields populated from banana path or override.

### Phase 5 — Similar sales ([S-01](./requirements.md)–[S-03](./requirements.md))

- Index/query sold listings by price and band; category filter.
- Buyer listing page + seller pricing helper widgets ([S-02](./requirements.md)).
- Cold-start messaging ([S-03](./requirements.md)).
- **Exit:** working similar-sales panels when data exists.

### Phase 6 — Buyer growth ([D-02](./requirements.md), [C-05](./requirements.md)–[C-06](./requirements.md))

- Share URLs, meta tags; watchlist; outbid notifications ([C-05](./requirements.md)–[C-06](./requirements.md)).
- Email provider integration (transactional).
- **Exit:** SEO/share acceptable baseline; notifications for key events.

### Phase 7 — Room preview ([R-01](./requirements.md)–[R-03](./requirements.md))

- Client-side canvas or server compositing: room photo + scaled listing cutout.
- Gating when no dimensions ([R-03](./requirements.md)); copy for expectations ([R-02](./requirements.md)).
- **Exit:** buyer can generate a preview from a room photo.

### Phase 8 — Hardening

- Payment integration if not deferred ([C-07](./requirements.md)); dispute/reporting MVP ([G-02](./requirements.md)).
- Load testing critical endpoints; security review ([N-03](./requirements.md)).
- Accessibility pass ([N-05](./requirements.md)); PWA if desired ([P-05](./requirements.md)).

---

## 5. Dependencies (Gantt-style logic)

```mermaid
flowchart LR
  P0[Phase 0 Bootstrap]
  P1[Phase 1 Foundation]
  P2[Phase 2 Auctions]
  P3[Phase 3 AI]
  P4[Phase 4 Banana]
  P5[Phase 5 Similar sales]
  P6[Phase 6 Growth]
  P7[Phase 7 Room preview]
  P8[Phase 8 Hardening]
  P0 --> P1 --> P2
  P2 --> P3
  P2 --> P5
  P1 --> P4
  P4 --> P7
  P3 --> P8
  P5 --> P6 --> P8
  P7 --> P8
```

- **Similar sales** needs **closed auctions with sale price** → after Phase 2 ([C-08](./requirements.md)).
- **Room preview** benefits from **dimensions** → best after Phase 4 ([B-02](./requirements.md)).

---

## 6. Milestones (suggested)

| Milestone | Criteria |
|-----------|----------|
| **M1 — Alpha** | Auth + listings + images + 255 cap (Phases 0–1). |
| **M2 — Beta** | Live auctions + public catalog + sold price stored (Phase 2). |
| **M3 — Feature-complete MVP** | AI assist + banana + similar sales + room preview + core notifications (Phases 3–7). |
| **M4 — Launch candidate** | Security, payments policy met, monitoring, backups (Phase 8). |

---

## 7. Out of scope (this plan)

- Native Android/iOS apps ([P-06](./requirements.md)).
- WebXR/AR room placement (post-MVP; noted in Vision).

---

## Document control

| Version | Date | Notes |
|---------|------|--------|
| 1.0 | 2026-03-30 | Initial plan |
