/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import Link from "next/link";
import { GeolocationHint } from "@/components/geolocation-hint";
import { prisma } from "@/lib/prisma";

export default async function BrowseListingsPage() {
  const listings = await prisma.listing.findMany({
    where: { status: "LIVE" },
    orderBy: { endsAt: "asc" },
    take: 48,
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      seller: { select: { name: true } },
    },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-zinc-900 dark:text-zinc-50">Live auctions</h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Open listings accepting bids. Payment and pickup are between buyer and seller in this MVP (
            <span className="font-medium">manual settlement</span>).
          </p>
        </div>
        <div className="lg:w-80">
          <GeolocationHint />
        </div>
      </div>

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {listings.length === 0 ? (
          <li className="text-zinc-600 dark:text-zinc-400">No live listings yet.</li>
        ) : (
          listings.map((l) => (
            <li
              key={l.id}
              className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
            >
              <Link href={`/listings/${l.id}`} className="block">
                <div className="aspect-[4/3] bg-zinc-100 dark:bg-zinc-900">
                  {l.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/uploads/${l.images[0].path}`}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="p-4">
                  <p className="font-medium text-zinc-900 dark:text-zinc-50">{l.title}</p>
                  <p className="mt-1 text-sm text-zinc-500">
                    Ends {l.endsAt ? new Date(l.endsAt).toLocaleString() : "—"}
                  </p>
                  <p className="mt-2 text-sm text-amber-800 dark:text-amber-400">
                    From ${(l.startingBidCents / 100).toFixed(2)}
                  </p>
                </div>
              </Link>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
