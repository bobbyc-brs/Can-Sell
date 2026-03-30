/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import type { PrismaClient } from "@prisma/client";

export function nextMinimumBidCents(params: {
  startingBidCents: number;
  bidIncrementCents: number;
  currentHighBidCents: number | null;
}): number {
  const { startingBidCents, bidIncrementCents, currentHighBidCents } = params;
  if (currentHighBidCents == null) return startingBidCents;
  return currentHighBidCents + bidIncrementCents;
}

export function isAuctionOpen(listing: {
  status: string;
  endsAt: Date | null;
}): boolean {
  if (listing.status !== "LIVE") return false;
  if (!listing.endsAt) return false;
  return new Date() < listing.endsAt;
}

export async function getCurrentHighBidCents(
  db: Pick<PrismaClient, "bid">,
  listingId: string,
): Promise<number | null> {
  const top = await db.bid.findFirst({
    where: { listingId },
    orderBy: { amountCents: "desc" },
    select: { amountCents: true },
  });
  return top?.amountCents ?? null;
}

/** If past end time, finalize listing, winner, and sale price (C-08). */
export async function closeAuctionIfEnded(
  db: PrismaClient,
  listingId: string,
) {
  const listing = await db.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.status !== "LIVE" || !listing.endsAt) return listing;
  if (new Date() < listing.endsAt) return listing;

  const highBid = await db.bid.findFirst({
    where: { listingId },
    orderBy: { amountCents: "desc" },
  });

  if (!highBid) {
    return db.listing.update({
      where: { id: listingId },
      data: {
        status: "ENDED",
        finalSalePriceCents: null,
        winnerId: null,
      },
    });
  }

  const meetsReserve =
    listing.reserveCents == null || highBid.amountCents >= listing.reserveCents;

  return db.listing.update({
    where: { id: listingId },
    data: meetsReserve
      ? {
          status: "ENDED",
          finalSalePriceCents: highBid.amountCents,
          winnerId: highBid.bidderId,
        }
      : {
          status: "ENDED",
          finalSalePriceCents: null,
          winnerId: null,
        },
  });
}
