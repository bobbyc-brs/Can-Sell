/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import type { PrismaClient, ListingStatus } from "@prisma/client";

/** Active = DRAFT or LIVE (requirements L-02; documented in DESIGN-DECISIONS.md). */
export const MAX_ACTIVE_LISTINGS = 255;

export function isActiveStatus(status: ListingStatus): boolean {
  return status === "DRAFT" || status === "LIVE";
}

export async function countActiveListingsForSeller(
  db: Pick<PrismaClient, "listing">,
  sellerId: string,
): Promise<number> {
  return db.listing.count({
    where: {
      sellerId,
      status: { in: ["DRAFT", "LIVE"] },
    },
  });
}

export async function assertCanCreateListing(
  db: Pick<PrismaClient, "listing">,
  sellerId: string,
): Promise<{ ok: true } | { ok: false; reason: "limit" }> {
  const n = await countActiveListingsForSeller(db, sellerId);
  if (n >= MAX_ACTIVE_LISTINGS) {
    return { ok: false, reason: "limit" };
  }
  return { ok: true };
}
