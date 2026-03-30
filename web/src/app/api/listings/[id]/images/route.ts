/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import { mkdir, writeFile } from "fs/promises";
import path, { posix } from "path";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES = 12;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;
  const listing = await prisma.listing.findUnique({
    where: { id },
    include: { images: true },
  });

  if (!listing || listing.sellerId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (listing.status !== "DRAFT") {
    return NextResponse.json({ error: "Images can only be added while listing is draft" }, { status: 400 });
  }
  if (listing.images.length >= MAX_IMAGES) {
    return NextResponse.json({ error: `Maximum ${MAX_IMAGES} images per listing` }, { status: 400 });
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file field" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return NextResponse.json({ error: "Only JPEG, PNG, or WebP allowed" }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const ext =
    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const name = `${crypto.randomUUID()}.${ext}`;
  const relDir = posix.join("listings", id);
  const absDir = path.join(process.cwd(), "public", "uploads", relDir);
  await mkdir(absDir, { recursive: true });
  const relPath = posix.join(relDir, name);
  await writeFile(path.join(absDir, name), buf);

  const image = await prisma.listingImage.create({
    data: {
      listingId: id,
      path: relPath,
      sortOrder: listing.images.length,
    },
  });

  return NextResponse.json({
    image: {
      ...image,
      url: `/uploads/${relPath}`,
    },
  });
}
