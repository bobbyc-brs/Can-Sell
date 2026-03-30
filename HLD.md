<!--
SPDX-License-Identifier: GPL-3.0-or-later
Copyright (C) 2026 Brighter Sight Inc.
Contact: info@brightersight.ca
-->

# Can-Sell — High Level Design (HLD)

This document describes the **logical architecture**, **domain model**, and **representative interactions** for the Can-Sell web application as implemented under `web/`. It complements [Vision.md](./Vision.md), [requirements.md](./requirements.md), [implementation-plan.md](./implementation-plan.md), and [DESIGN-DECISIONS.md](./DESIGN-DECISIONS.md).

---

## 1. Scope and assumptions

- **Delivery unit:** a single **Next.js** application (App Router) with **Route Handlers** for HTTP APIs and **React Server Components** where applicable.
- **Persistence:** **Prisma ORM**; development uses **SQLite**, production is expected to use **PostgreSQL** (same schema).
- **Authentication:** **Auth.js (NextAuth v5)** with **JWT sessions** and **Credentials** provider; passwords stored as **bcrypt** hashes.
- **Listing images:** files under `public/uploads/` (relative paths stored in `ListingImage.path`).

---

## 2. Logical architecture

```mermaid
flowchart TB
  subgraph client [Client tier]
    B[Browser / mobile web]
  end

  subgraph app [Application tier - Next.js]
    P[Pages RSC / Client components]
    API[Route Handlers /api/*]
    AUTH[Auth.js handlers]
  end

  subgraph data [Data tier]
    PR[Prisma Client]
    DB[(SQLite / PostgreSQL)]
  end

  subgraph static [Static assets]
    UP[public/uploads/*]
  end

  B --> P
  B --> API
  B --> AUTH
  P --> PR
  API --> PR
  AUTH --> PR
  PR --> DB
  B --> UP
  API --> UP
```

---

## 3. Domain model (UML class diagram)

The diagram mirrors the Prisma schema (`web/prisma/schema.prisma`). Money fields are in **integer cents** to avoid floating-point issues.

```mermaid
classDiagram
  direction TB

  class User {
    +String id
    +String email
    +String? name
    +String passwordHash
    +Boolean canBuy
    +Boolean canSell
    +DateTime createdAt
  }

  class Listing {
    +String id
    +String title
    +String description
    +ListingStatus status
    +String sellerId
    +DateTime? startsAt
    +DateTime? endsAt
    +Int startingBidCents
    +Int bidIncrementCents
    +Int? reserveCents
    +Int? finalSalePriceCents
    +String? winnerId
    +DateTime createdAt
    +DateTime updatedAt
  }

  class ListingImage {
    +String id
    +String listingId
    +String path
    +Int sortOrder
    +DateTime createdAt
  }

  class Bid {
    +String id
    +String listingId
    +String bidderId
    +Int amountCents
    +DateTime createdAt
  }

  class WatchlistEntry {
    +String id
    +String userId
    +String listingId
    +DateTime createdAt
  }

  class ListingStatus {
    <<enumeration>>
    DRAFT
    LIVE
    ENDED
  }

  User "1" --> "*" Listing : sells
  User "1" --> "*" Listing : wins
  User "1" --> "*" Bid : places
  User "1" --> "*" WatchlistEntry : has

  Listing "*" --> "1" User : seller
  Listing "*" --> "0..1" User : winner
  Listing --> ListingStatus : status

  Listing "1" --> "*" ListingImage : contains
  Listing "1" --> "*" Bid : receives
  Listing "1" --> "*" WatchlistEntry : watchedBy

  ListingImage "*" --> "1" Listing
  Bid "*" --> "1" Listing
  Bid "*" --> "1" User : bidder
  WatchlistEntry "*" --> "1" User
  WatchlistEntry "*" --> "1" Listing
```

**Business rules (high level):**

- At most **255** listings in **`DRAFT` or `LIVE`** per seller (not `ENDED`); enforced in application logic when creating listings.
- **`LIVE`** listings require `endsAt` &gt; `startsAt` (or effective start) and at least one image before publish.
- **Reserve:** on close, if the highest bid is below `reserveCents`, there is **no winner** and `finalSalePriceCents` remains unset.
- **Auction close** is applied when a listing is read or acted upon (`closeAuctionIfEnded` in code paths such as `GET /api/listings/[id]`).

---

## 4. Sequence diagrams — typical use cases

### 4.1 Register and sign in

New users register via JSON API; subsequent requests use the Auth.js session cookie after `signIn`.

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant B as Browser
  participant API as POST /api/auth/register
  participant P as Prisma
  participant DB as Database

  U->>B: Submit email / password / name
  B->>API: JSON { email, password, name? }
  API->>P: user.create (bcrypt hash)
  P->>DB: INSERT User
  DB-->>P: User row
  P-->>API: 201 { user }
  API-->>B: 201

  Note over B: Client calls signIn("credentials") or navigates to /login

  B->>B: POST /api/auth/callback/credentials (Auth.js)
  B->>P: findUnique User by email + bcrypt compare
  P->>DB: SELECT User
  DB-->>P: User
  P-->>B: JWT session cookie set
  B-->>U: Redirect to /dashboard
```

### 4.2 Seller — create draft listing (255 cap)

```mermaid
sequenceDiagram
  autonumber
  actor S as Seller
  participant B as Browser
  participant API as POST /api/listings
  participant AUTH as auth()
  participant P as Prisma
  participant DB as Database

  S->>B: New listing form
  B->>API: POST { title, description } + session cookie
  API->>AUTH: session
  AUTH-->>API: user id
  API->>P: count listings where sellerId & DRAFT|LIVE
  P->>DB: SELECT COUNT
  DB-->>P: count
  alt count >= 255
    P-->>API: (implicit)
    API-->>B: 409 Too many active listings
  else count < 255
    API->>P: listing.create status DRAFT
    P->>DB: INSERT Listing
    DB-->>P: Listing
    API-->>B: 201 { listing }
    B-->>S: Redirect to edit flow
  end
```

### 4.3 Seller — upload image and publish auction

```mermaid
sequenceDiagram
  autonumber
  actor S as Seller
  participant B as Browser
  participant IMG as POST .../images
  participant PUB as POST .../publish
  participant FS as public/uploads
  participant P as Prisma

  S->>B: Select image file (draft only)
  B->>IMG: multipart form field "file"
  IMG->>IMG: Validate type/size; mkdir + write file
  IMG->>FS: write listings/{listingId}/{uuid}.ext
  IMG->>P: listingImage.create
  P-->>IMG: image row
  IMG-->>B: 200 { image, url }

  S->>B: Set end time; Publish
  B->>PUB: POST { endsAt, startsAt? } ISO timestamps
  PUB->>P: find listing + images
  alt no images or not DRAFT
    PUB-->>B: 400 error
  else valid
    PUB->>P: listing.update status LIVE, startsAt, endsAt
    P-->>PUB: updated Listing
    PUB-->>B: 200 { listing }
    B-->>S: Navigate to public listing
  end
```

### 4.4 Buyer — view listing and place bid

Includes optional **auction finalization** when `endsAt` has passed.

```mermaid
sequenceDiagram
  autonumber
  actor B as Buyer
  participant BR as Browser
  participant GET as GET /api/listings/[id] or page
  participant BID as POST .../bid
  participant A as closeAuctionIfEnded + rules
  participant P as Prisma

  B->>BR: Open listing URL
  BR->>GET: GET listing (SSR or fetch)
  GET->>A: closeAuctionIfEnded(listingId)
  A->>P: load Listing; if LIVE and now > endsAt, finalize winner/price or no sale
  P-->>A: persisted state
  A-->>GET: current Listing
  GET-->>BR: HTML/JSON with status, min bid

  B->>BR: Enter bid amount
  BR->>BID: POST { amountCents } + session
  BID->>A: closeAuctionIfEnded (again)
  BID->>P: validate LIVE, not seller, amount >= min next bid
  BID->>P: bid.create
  P-->>BID: Bid
  BID-->>BR: 201 { bid }
  BR-->>B: Refresh UI / show success
```

### 4.5 Buyer — add to watchlist

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant BR as Browser
  participant W as POST /api/listings/[id]/watch
  participant P as Prisma

  U->>BR: Click "Add to watchlist"
  BR->>W: POST + session cookie
  W->>P: watchlistEntry.upsert (userId, listingId)
  P-->>W: entry
  W-->>BR: 200 { ok: true }
```

### 4.6 Similar sales (same final price)

```mermaid
sequenceDiagram
  autonumber
  participant C as Client or SSR
  participant API as GET /api/similar-sales
  participant P as Prisma
  participant DB as Database

  C->>API: ?priceCents=12345
  API->>P: findMany Listing ENDED, finalSalePriceCents = priceCents
  P->>DB: SELECT (limited fields)
  DB-->>P: rows
  API-->>C: JSON { listings[] }
```

---

## 5. Related interfaces (non-UML)

| Surface | Responsibility |
|---------|----------------|
| `GET/POST /api/auth/*` | Auth.js OAuth/credentials endpoints |
| `POST /api/auth/register` | Email/password registration (bcrypt) |
| `GET/POST /api/listings` | List/browse (public) / create draft (auth) |
| `GET/PATCH/DELETE /api/listings/[id]` | Read/update/delete draft listing |
| `POST .../images` | Multipart upload for draft listings |
| `POST .../publish` | Transition `DRAFT` → `LIVE` |
| `POST .../bid` | Place bid on open auction |
| `POST/DELETE .../watch` | Watchlist |
| `GET /api/similar-sales` | Sold listings at same `finalSalePriceCents` |

---

## 6. Document control

| Version | Date | Notes |
|---------|------|--------|
| 1.0 | 2026-03-30 | Initial HLD aligned with `web/prisma/schema.prisma` and route handlers |
