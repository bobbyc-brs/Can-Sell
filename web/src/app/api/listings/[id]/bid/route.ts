/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  closeAuctionIfEnded,
  getCurrentHighBidCents,
  isAuctionOpen,
  nextMinimumBidCents,
} from "@/lib/auction";

export const runtime = "nodejs";

const bidSchema = z.object({
  amountCents: z.number().int().min(1),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;

  await closeAuctionIfEnded(prisma, id);

  const listing = await prisma.listing.findUnique({ where: { id } });
  if (!listing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (listing.sellerId === session.user.id) {
    return NextResponse.json({ error: "You cannot bid on your own listing" }, { status: 400 });
  }

  if (!isAuctionOpen(listing)) {
    return NextResponse.json({ error: "Auction is not open for bidding" }, { status: 400 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bidSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const high = await getCurrentHighBidCents(prisma, id);
  const minBid = nextMinimumBidCents({
    startingBidCents: listing.startingBidCents,
    bidIncrementCents: listing.bidIncrementCents,
    currentHighBidCents: high,
  });

  if (parsed.data.amountCents < minBid) {
    return NextResponse.json(
      { error: `Bid must be at least ${minBid} cents`, minBidCents: minBid },
      { status: 400 },
    );
  }

  const bid = await prisma.bid.create({
    data: {
      listingId: id,
      bidderId: session.user.id,
      amountCents: parsed.data.amountCents,
    },
  });

  return NextResponse.json({ bid }, { status: 201 });
}
