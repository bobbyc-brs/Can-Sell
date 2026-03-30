<!--
SPDX-License-Identifier: GPL-3.0-or-later
Copyright (C) 2026 Brighter Sight Inc.
Contact: info@brightersight.ca
-->

# Can-Sell — Requirements

This document specifies **functional** and **non-functional** requirements for the Can-Sell web application. It implements the product direction in [Vision.md](./Vision.md). Requirement IDs are stable for traceability to [test-plan.md](./test-plan.md) and [implementation-plan.md](./implementation-plan.md).

**Conventions**

- **Must** / **Should** / **Could** follow RFC-style priority (Must = MVP blocker, Should = planned near-term, Could = defer if needed).
- **Open** items need a product or legal decision before implementation.

---

## 1. Platform and delivery

| ID | Requirement | Priority |
|----|-------------|----------|
| P-01 | The product SHALL be delivered as a **responsive web application** usable on desktop and mobile browsers. | Must |
| P-02 | The application SHALL support **HTTPS** in all production environments. | Must |
| P-03 | Listing photo capture SHALL work via **file upload**; on supported browsers it SHOULD support **in-browser camera** (`getUserMedia` or equivalent). | Must / Should |
| P-04 | The application SHOULD request **geolocation** (GPS) when a feature requires it (e.g. distance to pickup, region filter), with a clear rationale and **graceful behavior if denied**. | Should |
| P-05 | The application MAY be installable as a **PWA** (manifest, service worker); core flows MUST work without installation. | Could |
| P-06 | **Native Android and iOS applications** are out of scope for this requirements baseline. | Must (neg.) |

---

## 2. Identity, accounts, and roles

| ID | Requirement | Priority |
|----|-------------|----------|
| A-01 | Users SHALL be able to **register** and **authenticate**. **Implemented:** email/password via Auth.js (NextAuth v5); OAuth can be added later. | Must |
| A-02 | The system SHALL distinguish **buyer** and **seller** capabilities; a single account MAY hold both roles. | Must |
| A-03 | Sessions SHALL expire according to a documented policy; sensitive actions SHALL require a fresh authentication check where appropriate. | Should |

---

## 3. Seller: catalog and listings

| ID | Requirement | Priority |
|----|-------------|----------|
| L-01 | A seller SHALL be able to create, edit, and delete **draft** listings. | Must |
| L-02 | The system SHALL enforce a maximum of **255 active listings** per seller. **Active** = `DRAFT` or `LIVE` (not `ENDED`). See [DESIGN-DECISIONS.md](./DESIGN-DECISIONS.md) ADR-012. | Must |
| L-03 | A listing SHALL support **one or more images**, stored durably, with reasonable size and format limits documented. | Must |
| L-04 | A listing SHALL include **title**, **description** (seller-editable), and fields needed for auction display (see §5). | Must |
| L-05 | Listing **lifecycle** SHALL include at least: **draft** → **scheduled/live** → **ended** (and terminal states such as **sold** / **unsold** as applicable). | Must |
| L-06 | Sellers SHOULD receive **in-app or email** notifications for material events (e.g. outbid on own purchase, sale completed); exact set Open. | Should |

---

## 4. AI-assisted identification and copy

| ID | Requirement | Priority |
|----|-------------|----------|
| AI-01 | Given listing image(s), the system SHOULD propose **item identification** (e.g. category, object type) and **salient features** (e.g. materials, style, condition cues). | Should |
| AI-02 | The system SHOULD propose **title** and **description** text; all AI-generated content SHALL be **reviewable and editable** before publish. | Must |
| AI-03 | The system SHALL apply **rate limiting** and **content policy** checks on AI calls (abuse prevention, unsafe content). | Must |
| AI-04 | Published listings SHALL attribute final copy to **seller approval** (no implied third-party warranty on AI guesses). | Should |

---

## 5. Auctions and commerce (eBay-like core)

| ID | Requirement | Priority |
|----|-------------|----------|
| C-01 | The system SHALL support **timed auctions** with configurable **start** and **end** time (timezone handling Open). | Must |
| C-02 | Bidders SHALL place bids at or above the **minimum next bid**; the system SHOULD support **proxy / maximum bid** semantics (exact rules Open). | Must / Should |
| C-03 | Listings MAY support a **reserve price**; behavior when reserve not met SHALL be explicit in UI and docs. | Should |
| C-04 | Listings MAY support **fixed price** or **buy-now** alongside or instead of auction (policy Open). | Could |
| C-05 | Users SHALL be able to **watchlist** listings. | Should |
| C-06 | Users SHOULD receive **outbid** notifications (in-app and/or email) when outbid. | Should |
| C-07 | **Payment** and **pickup/shipping** flows SHALL exist at least at a **documented MVP level** (Open: integrated PSP vs. manual settlement). | Must |
| C-08 | The system SHALL persist **final sale price** (hammer or sold-for) for ended auctions to support reporting and **similar sales**. | Must |

---

## 6. Banana for scale

| ID | Requirement | Priority |
|----|-------------|----------|
| B-01 | Sellers SHALL optionally enable a **banana-for-scale** flow with guidance (e.g. full banana visible, parallel to camera). | Should |
| B-02 | When the feature is used, the system SHOULD estimate **approximate dimensions** from the image and a **configurable reference length** (default banana length). | Should |
| B-03 | Listings using this feature SHALL show **estimated dimensions** and a clear **disclaimer** that values are approximate. | Must |
| B-04 | Sellers SHALL be able to **override** dimensions manually. | Should |

---

## 7. Room preview (“How will this look in my room?”)

| ID | Requirement | Priority |
|----|-------------|----------|
| R-01 | Buyers SHALL be able to upload or capture a **room image** and see a **2D overlay** of the listing image scaled using available **dimension** data. | Should |
| R-02 | The UI SHALL set expectations (lighting, perspective, not a guarantee of fit). | Must |
| R-03 | If dimensions are missing, the feature SHALL degrade gracefully (message or disabled state). | Must |

---

## 8. Similar sales

| ID | Requirement | Priority |
|----|-------------|----------|
| S-01 | The system SHALL expose **similar sales**: items that **sold** at the **same final price** or within a **configurable price band**, optionally filtered by **category** or tags. | Should |
| S-02 | Surfaces SHALL exist for **buyers** (price confidence) and **sellers** (pricing insight), without exposing unnecessary **PII** or exact addresses. | Must |
| S-03 | When insufficient data exists, the UI SHALL **hide** or **explain** cold-start (per Vision). | Should |

---

## 9. Discovery and marketing

| ID | Requirement | Priority |
|----|-------------|----------|
| D-01 | Public listings SHALL be **searchable** and **browsable** without an account where policy allows. | Must |
| D-02 | Listing pages SHOULD be **shareable** (stable URLs) and include basic **SEO** metadata. | Should |
| D-03 | Structured data for discovery (e.g. Open Graph) SHOULD be supported for listings. | Could |

---

## 10. Non-functional requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| N-01 | **Availability:** Target uptime for production SHALL be documented (e.g. 99.5% ex-maintenance); exact SLO Open. | Should |
| N-02 | **Performance:** Core pages SHOULD meet documented p95 load times on reference hardware/network. | Should |
| N-03 | **Security:** Passwords (if used) SHALL be stored with modern hashing; APIs SHALL use authentication appropriate to sensitivity; OWASP ASVS alignment SHOULD be the baseline. | Must |
| N-04 | **Privacy:** Geolocation and personal data SHALL be processed per a published **privacy policy**; data minimization for **similar sales**. | Must |
| N-05 | **Accessibility:** The web UI SHOULD meet **WCAG 2.1 Level AA** for primary flows where feasible. | Should |
| N-06 | **Observability:** Production SHALL have **logging**, **metrics**, and **error tracking** for critical paths. | Should |
| N-07 | **Backups:** Listing images and transactional data SHALL be backed up per an RPO/RTO Open. | Should |

---

## 11. Compliance and policy (placeholders)

| ID | Requirement | Priority |
|----|-------------|----------|
| G-01 | Auctions, consumer sales, and payment handling SHALL be reviewed for **jurisdiction** before launch (legal). | Must |
| G-02 | **Trust & safety:** reporting of mislisted items, abusive users, and dispute hooks SHALL exist at least as **MVP policy + contact** (in-product reporting Open). | Should |

---

## 12. Traceability

| Vision area | Requirement IDs |
|---------------|-----------------|
| Web + camera + GPS | P-01–P-06 |
| Catalog 255 | L-02 |
| AI | AI-01–AI-04 |
| Auctions | C-01–C-08 |
| Banana | B-01–B-04 |
| Room preview | R-01–R-03 |
| Similar sales | S-01–S-03 |
| Discovery | D-01–D-03 |
| Non-functional | N-01–N-07 |

---

## Document control

| Version | Date | Notes |
|---------|------|--------|
| 1.0 | 2026-03-30 | Initial baseline from Vision.md |
