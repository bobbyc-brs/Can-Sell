/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { countActiveListingsForSeller, MAX_ACTIVE_LISTINGS } from "@/lib/listings";

export default async function MyListingsPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const [listings, activeCount] = await Promise.all([
    prisma.listing.findMany({
      where: { sellerId: session.user.id },
      orderBy: { updatedAt: "desc" },
      include: { images: { take: 1 } },
    }),
    countActiveListingsForSeller(prisma, session.user.id),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">My listings</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Active (draft + live): {activeCount} / {MAX_ACTIVE_LISTINGS}
          </p>
        </div>
        <Link
          href="/dashboard/listings/new"
          className={`rounded-lg px-4 py-2 font-medium text-white ${
            activeCount >= MAX_ACTIVE_LISTINGS
              ? "cursor-not-allowed bg-zinc-400"
              : "bg-amber-600 hover:bg-amber-700"
          }`}
          aria-disabled={activeCount >= MAX_ACTIVE_LISTINGS}
        >
          New listing
        </Link>
      </div>

      <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {listings.length === 0 ? (
          <li className="p-6 text-zinc-600 dark:text-zinc-400">No listings yet.</li>
        ) : (
          listings.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <p className="font-medium text-zinc-900 dark:text-zinc-100">{l.title}</p>
                <p className="text-sm text-zinc-500">
                  {l.status} · updated {l.updatedAt.toISOString().slice(0, 10)}
                </p>
              </div>
              <Link
                href={`/dashboard/listings/${l.id}/edit`}
                className="text-sm font-medium text-amber-700 hover:underline dark:text-amber-500"
              >
                Edit
              </Link>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
