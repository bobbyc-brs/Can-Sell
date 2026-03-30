/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const publishSchema = z.object({
  endsAt: z.string().datetime(),
  startsAt: z.string().datetime().optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const existing = await prisma.listing.findUnique({
    where: { id },
    include: { images: true },
  });

  if (!existing || existing.sellerId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (existing.status !== "DRAFT") {
    return NextResponse.json({ error: "Listing is not a draft" }, { status: 400 });
  }
  if (existing.images.length === 0) {
    return NextResponse.json({ error: "Add at least one image before publishing" }, { status: 400 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = publishSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const endsAt = new Date(parsed.data.endsAt);
  const startsAt = parsed.data.startsAt ? new Date(parsed.data.startsAt) : new Date();
  if (!(endsAt > startsAt)) {
    return NextResponse.json({ error: "endsAt must be after startsAt" }, { status: 400 });
  }

  const listing = await prisma.listing.update({
    where: { id },
    data: {
      status: "LIVE",
      startsAt,
      endsAt,
    },
  });

  return NextResponse.json({ listing });
}
