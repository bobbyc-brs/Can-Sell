/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  let listingCount = 0;
  let dbOk = false;
  try {
    listingCount = await prisma.listing.count();
    dbOk = true;
  } catch {
    dbOk = false;
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-16 sm:px-6">
      <div className="max-w-2xl space-y-4">
        <p className="text-sm font-medium uppercase tracking-wide text-amber-700 dark:text-amber-500">
          Local auctions, clear listings
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          Turn photos into sellable lots—with AI help and fair bidding.
        </h1>
        <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
          Can-Sell is GPL-licensed software from Brighter Sight Inc. Catalog up to 255 active listings,
          run timed auctions, and browse similar sales—see the repo docs for the full vision.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/listings"
          className="inline-flex rounded-full bg-amber-600 px-5 py-2.5 font-medium text-white hover:bg-amber-700"
        >
          Browse live auctions
        </Link>
        <Link
          href="/register"
          className="inline-flex items-center rounded-full border border-zinc-300 px-5 py-2.5 font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          Create account
        </Link>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Database</dt>
          <dd className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {dbOk ? "Connected" : "Unavailable"}
          </dd>
          <dd className="mt-2 text-sm text-zinc-600 dark:text-zinc-500">
            {dbOk
              ? "SQLite (dev) via Prisma — use PostgreSQL in production."
              : "Check DATABASE_URL and run migrations."}
          </dd>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Listings in DB</dt>
          <dd className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {dbOk ? listingCount : "—"}
          </dd>
          <dd className="mt-2 text-sm text-zinc-600 dark:text-zinc-500">
            Users, listings, bids, images, watchlist — see /dashboard when signed in.
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-3">
        <span className="inline-flex items-center rounded-full bg-zinc-200 px-3 py-1 text-xs font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
          Next.js 16 · React 19
        </span>
        <span className="inline-flex items-center rounded-full bg-zinc-200 px-3 py-1 text-xs font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
          Prisma · SQLite (dev)
        </span>
        <Link
          href="/api/health"
          className="inline-flex items-center rounded-full border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          GET /api/health
        </Link>
      </div>
    </main>
  );
}
