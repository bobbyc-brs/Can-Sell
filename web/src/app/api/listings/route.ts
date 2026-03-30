/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { assertCanCreateListing, MAX_ACTIVE_LISTINGS } from "@/lib/listings";

export const runtime = "nodejs";

const createSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(20_000).optional(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const status = searchParams.get("status");

  const where = {
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
          ],
        }
      : {}),
    ...(status === "LIVE" || status === "ENDED" || status === "DRAFT"
      ? { status: status as "LIVE" | "ENDED" | "DRAFT" }
      : { status: "LIVE" as const }),
  };

  const listings = await prisma.listing.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take: 50,
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      seller: { select: { name: true, email: true } },
    },
  });

  return NextResponse.json({ listings });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { canSell: true },
  });
  if (!user?.canSell) {
    return NextResponse.json({ error: "Selling not enabled for this account" }, { status: 403 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const gate = await assertCanCreateListing(prisma, session.user.id);
  if (!gate.ok) {
    return NextResponse.json(
      { error: `Maximum of ${MAX_ACTIVE_LISTINGS} active listings (draft + live) reached.` },
      { status: 409 },
    );
  }

  const listing = await prisma.listing.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description ?? "",
      sellerId: session.user.id,
      status: "DRAFT",
    },
  });

  return NextResponse.json({ listing }, { status: 201 });
}
