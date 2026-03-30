/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

/** Similar sales (S-01): sold listings at the same final price (cents). */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const raw = searchParams.get("priceCents");
  if (raw == null) {
    return NextResponse.json({ error: "priceCents query required" }, { status: 400 });
  }
  const priceCents = Number.parseInt(raw, 10);
  if (!Number.isFinite(priceCents) || priceCents < 0) {
    return NextResponse.json({ error: "Invalid priceCents" }, { status: 400 });
  }

  const listings = await prisma.listing.findMany({
    where: {
      status: "ENDED",
      finalSalePriceCents: priceCents,
    },
    take: 24,
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      finalSalePriceCents: true,
      status: true,
    },
  });

  return NextResponse.json({ listings });
}
