/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { closeAuctionIfEnded } from "@/lib/auction";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const patchSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(20_000).optional(),
  startingBidCents: z.number().int().min(1).optional(),
  bidIncrementCents: z.number().int().min(1).optional(),
  reserveCents: z.union([z.number().int().min(1), z.null()]).optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: RouteContext) {
  const { id } = await ctx.params;
  await closeAuctionIfEnded(prisma, id);
  const listing = await prisma.listing.findUnique({
    where: { id },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      seller: { select: { id: true, name: true, email: true } },
      bids: { orderBy: { amountCents: "desc" }, take: 10, include: { bidder: { select: { name: true, email: true } } } },
    },
  });
  if (!listing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ listing });
}

export async function PATCH(req: Request, ctx: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const existing = await prisma.listing.findUnique({ where: { id } });
  if (!existing || existing.sellerId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (existing.status !== "DRAFT") {
    return NextResponse.json({ error: "Only draft listings can be edited" }, { status: 400 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const patch = parsed.data;
  const listing = await prisma.listing.update({
    where: { id },
    data: {
      ...(patch.title !== undefined && { title: patch.title }),
      ...(patch.description !== undefined && { description: patch.description }),
      ...(patch.startingBidCents !== undefined && { startingBidCents: patch.startingBidCents }),
      ...(patch.bidIncrementCents !== undefined && { bidIncrementCents: patch.bidIncrementCents }),
      ...(patch.reserveCents !== undefined && { reserveCents: patch.reserveCents }),
    },
  });

  return NextResponse.json({ listing });
}

export async function DELETE(_req: Request, ctx: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const existing = await prisma.listing.findUnique({ where: { id } });
  if (!existing || existing.sellerId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (existing.status === "LIVE") {
    return NextResponse.json({ error: "Cannot delete a live auction" }, { status: 400 });
  }

  await prisma.listing.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
