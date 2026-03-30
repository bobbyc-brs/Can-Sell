/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { ListingEditForm } from "@/components/listing-edit-form";
import { prisma } from "@/lib/prisma";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditListingPage({ params }: PageProps) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) notFound();

  const listing = await prisma.listing.findUnique({
    where: { id },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });

  if (!listing || listing.sellerId !== session.user.id) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-zinc-500">
        <Link href="/dashboard/listings" className="text-amber-700 hover:underline dark:text-amber-500">
          ← My listings
        </Link>
      </p>
      <ListingEditForm
        listing={{
          id: listing.id,
          title: listing.title,
          description: listing.description,
          status: listing.status,
          startingBidCents: listing.startingBidCents,
          bidIncrementCents: listing.bidIncrementCents,
          reserveCents: listing.reserveCents,
          endsAt: listing.endsAt?.toISOString() ?? null,
          images: listing.images.map((i) => ({
            id: i.id,
            path: i.path,
            sortOrder: i.sortOrder,
          })),
        }}
      />
    </div>
  );
}
