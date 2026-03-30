<!--
SPDX-License-Identifier: GPL-3.0-or-later
Copyright (C) 2026 Brighter Sight Inc.
Contact: info@brightersight.ca
-->

# Can-Sell — Product Vision

## Purpose

This document captures the product vision for **Can-Sell**: a buying and selling system delivered as a **web application** (including phone browsers with camera and location), inspired by established online auction and estate-sale platforms, augmented with **AI-assisted cataloging** and distinctive tools (**banana for scale**, **room preview**, **similar sales**). It is intended to align engineering, design, and go-to-market decisions.

---

## Market context: MaxSold and similar platforms

### MaxSold (reference model)

[MaxSold](https://maxsold.com) is a North American–focused platform for **online auctions**, often used for **estate sales, downsizing, and liquidation**. Typical characteristics (public materials and third-party summaries):

| Dimension | Typical pattern |
|-----------|------------------|
| **Listing model** | Items grouped into **lots**; catalog with photos and descriptions. |
| **Service tiers** | **Seller-managed** (seller catalogs; platform markets and runs the sale) vs **managed** (platform assists with photography, lotting, and sometimes on-site pickup coordination in select regions). |
| **Auction cadence** | Multi-day online bidding (often roughly a week), with strong activity near closing. |
| **Pricing** | Platform fee / commission on gross sales; minimum fees may apply for seller-managed options. |
| **Fulfillment** | Emphasis on **local pickup** windows; payment collection handled through the platform in many flows. |
| **Positioning** | High sell-through for household and estate inventory; geographic coverage in many metro areas. |

MaxSold illustrates that **trust, clear lot descriptions, predictable timelines, and local buyer pools** matter as much as the auction mechanic itself.

### Comparable platform patterns

The broader market includes several archetypes Can-Sell can learn from:

- **Regional estate / liquidation auctioneers** (e.g., operators using white-label or custom sites): strong **local marketing**, **scheduled closings**, and **category breadth** (furniture, tools, collectibles).
- **Nationwide online auction marketplaces** (e.g., [Auction Nation](https://auctionnation.com/), regional houses): **nationwide shipping** on some sales; mix of business liquidation and consumer goods.
- **Liquidation / B2B-oriented live or timed auctions** (e.g., [888Lots](https://888lots.com)-style): **volume**, **reseller buyers**, and **video or live** components in some cases.
- **General C2C marketplaces with auctions** (**eBay**): **timed auctions**, **reserve prices**, **Buy It Now** alongside auctions, **Best Offer**, **proxy bidding**, and mature **trust & dispute** tooling.

**Implication for Can-Sell:** Differentiation should not assume “auction only”—buyers expect **clarity on fees, pickup/shipping, end time, and bidder identity protections** similar to eBay, while sellers benefit from **simple lot workflows** reminiscent of MaxSold’s seller-managed path.

---

## Product vision (Can-Sell)

**Can-Sell helps individuals and small sellers turn photographed household goods into **cataloged, marketable auction listings**—with **AI** for item and **feature** identification and copy, optional **banana-for-scale** dimensions, and tools for buyers (**room preview**, **similar sales**)—then **reach buyers** through **advertising and auction mechanics** comparable in spirit to eBay, scoped to a **manageable catalog size** suitable for real homes and small sellers. Delivery is a **responsive web app** on desktop and phone; native store apps are deferred.**

### Design principles

1. **Web application first** — A single **responsive web app** is the delivery vehicle for now. Phones are supported as **mobile web**: touch-first layouts, installable **PWA** where useful, and browser APIs for **camera** (capture/upload) and **geolocation** (GPS) for local discovery, pickup context, or region-aware features—without requiring native Android or iOS apps in the initial phase.
2. **Seller-first capture** — Photo capture via **getUserMedia** / file upload on mobile browsers; desktop supports batch upload and editing.
3. **AI for identification and features** — Models suggest **what the item is**, **salient product features** (materials, era, condition signals, category-specific attributes), and **listing copy**; everything remains **editable** before publish.
4. **Bounded catalog** — Support **up to 255 active items** per seller (or per sale event—product decision) to keep UX and operations tractable.
5. **Fair, understandable auctions** — Clear rules: start price, increments, reserve (if offered), anti-sniping policy, and payment/pickup expectations.
6. **Future native apps (optional)** — If demand warrants, **Android** and **Apple** clients can follow the same APIs; they are **not** in the current scope.

---

## Signature product features

### Banana for scale (sellers)

Sellers can place a **standard reference object—a banana**—in the frame (the familiar “banana for scale” meme, used deliberately as a **known-length reference**). The system uses **computer vision** to detect the banana and estimate **relative pixel scale**, then infers **approximate real-world dimensions** for the item (height/width/depth as applicable), subject to perspective and lens distortion.

- **UX:** Optional step during photo flow (“Add a banana for scale?”) with tips (parallel to camera, full banana visible).
- **Output:** Display **estimated dimensions** on the listing; clear **disclaimer** that figures are approximate.
- **Tech note:** Calibration may combine **known banana length** (configurable average or user-confirmed “ruler” once) with **segmentation** of banana vs. object.

### “How will this look in my room?” (buyers)

Buyers can preview how a listed item might appear **in their own space** before bidding or buying.

- **Direction A (web-feasible):** Upload or capture a **room photo**, then **composite** or **overlay** the item (2D) with simple **scale** using listing dimensions (including banana-derived estimates when present).
- **Direction B (later):** **WebXR** or platform AR where supported for more immersive placement.
- **UX:** Clear lighting/scale caveats; works best when listing includes trustworthy size data.

### Similar sales (sellers and buyers)

A **similar sales** experience shows **other items that sold at the same final price** (or same price band), drawn from **closed transactions** on the platform (and metadata like category when available).

- **Buyers:** “Others paid **$X** for comparable sold items”—builds price confidence and trust.
- **Sellers:** “Items like yours have sold for **$X**”—supports reserve and start-price decisions.
- **Requirements:** Persist **final hammer price** (or sold-for amount), **category/tags**, and **time window** for queries; **privacy** (no unnecessary exposure of parties or exact addresses).

---

## Core capabilities (mapped to requirements)

| Requirement | Vision statement |
|-------------|------------------|
| **Web app (phones included)** | One **responsive web application**; on phones, **mobile web** with **camera** access for listing photos and **GPS** where useful (e.g. local auctions, pickup maps, region filters). **PWA** optional. |
| **AI: identify items & features** | Vision + LLM (or specialized models): **item identification**, **product features** (attributes, materials, style, condition cues), plus **titles and descriptions**; seller reviews and edits before publish. |
| **Banana for scale** | Optional **reference-object** flow; CV-based **dimension estimates** on listing with transparency about accuracy. |
| **Room preview (“in my room”)** | Buyer tool: **place item in room photo** (2D first); optional richer AR later. |
| **Similar sales** | Search **sold** inventory by **same price** (or band) plus optional category; surfaces for both buyers and sellers. |
| **Seller photos** | Browser camera and gallery upload; image quality hints (lighting, resolution). |
| **Catalog up to 255 items** | Enforced limits in data model and UI; dashboards for “draft / live / ended” states. |
| **Advertise to buyers** | **SEO** for public listings, **shareable links**, optional **email/social hooks**, structured data; future paid promotion (TBD). |
| **Auction & buy flows (eBay-like)** | **Timed auctions**, **proxy/max bids**, **reserve** (optional), **fixed price** / **buy-now** where policy allows, **watchlists**, **outbid notifications**, orders through **payment** and **pickup/shipping** confirmation. |

---

## Scope phases (suggested)

1. **Foundation** — Auth, item CRUD with 255 cap, image storage, basic auction engine, **responsive web UI**, **geolocation** and **camera** permissions UX.
2. **AI layer** — Identification, **feature extraction**, and description suggestions with review UX and guardrails (rate limits, content policy).
3. **Banana for scale** — Detection + dimension estimation pipeline and listing display.
4. **Buyer growth** — Public catalog, search, share, SEO, email notifications; **similar sales** (indexed sold prices).
5. **Room preview** — 2D room photo + scaled overlay; evaluate WebXR/AR as a follow-on.
6. **Native Android / Apple apps** — **Out of scope** until the web product proves the model; reuse the same APIs if pursued later.

---

## Risks and open decisions

- **Regulated activities** — Auctions, payments, and **second-hand sales** vary by **country/state**; legal review before launch in target jurisdictions.
- **Trust & safety** — Fraud, non-paying bidders, and misdescribed items require **policies**, **reporting**, and possibly **escrow** or **deposit** models.
- **AI accuracy** — Misidentified items create disputes; **human confirmation** before publish is mandatory.
- **Banana / dimension accuracy** — Perspective, partial occlusion, and non-standard bananas skew estimates; **disclaimers** and optional **manual dimension override** reduce liability.
- **Room preview expectations** — 2D compositing is not true lighting/interaction; set user expectations to avoid disappointment.
- **Similar sales data** — Need enough **closed sales** for meaningful matches; cold-start may use **price bands** or hide the widget until N sales exist.
- **Browser variance** — **Camera** and **geolocation** require **HTTPS**, permission UX, and fallbacks when denied.
- **Operational model** — MaxSold blends **platform fees** with **services**; Can-Sell must choose **fee structure** (listing, commission, subscription) early enough to shape product.

---

## Success metrics (initial)

- Time from **first photo** to **published lot**.
- **Sell-through** and **average bid count** per lot.
- **Seller edit rate** on AI suggestions (quality signal).
- **Repeat listings** and **returning bidders**.
- **Banana flow usage** and correlation with fewer size-related returns or disputes.
- **Room preview** engagement and conversion vs. control (if A/B tested).

---

## Document status

- **Version:** 1.1  
- **Last updated:** 2026-03-30  
- **Sources:** Public web summaries of MaxSold, comparable auction marketplaces, and eBay-style auction mechanics; refine with primary research and user interviews before major investment.
