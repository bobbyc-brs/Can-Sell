/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { BidForm } from "@/components/bid-form";
import {
  closeAuctionIfEnded,
  getCurrentHighBidCents,
  isAuctionOpen,
  nextMinimumBidCents,
} from "@/lib/auction";
import { prisma } from "@/lib/prisma";
import { WatchlistButton } from "@/components/watchlist-button";

type PageProps = { params: Promise<{ id: string }> };

export default async function PublicListingPage({ params }: PageProps) {
  const { id } = await params;
  await closeAuctionIfEnded(prisma, id);

  const listing = await prisma.listing.findUnique({
    where: { id },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      seller: { select: { id: true, name: true } },
      bids: { orderBy: { amountCents: "desc" }, take: 5, include: { bidder: { select: { name: true } } } },
    },
  });

  if (!listing) {
    notFound();
  }

  const session = await auth();
  if (listing.status === "DRAFT" && session?.user?.id !== listing.sellerId) {
    notFound();
  }

  const high = await getCurrentHighBidCents(prisma, id);
  const minBid = nextMinimumBidCents({
    startingBidCents: listing.startingBidCents,
    bidIncrementCents: listing.bidIncrementCents,
    currentHighBidCents: high,
  });
  const open = isAuctionOpen(listing);
  const isSeller = session?.user?.id === listing.sellerId;

  let similar: { id: string; title: string; finalSalePriceCents: number | null }[] = [];
  if (listing.status === "ENDED" && listing.finalSalePriceCents != null) {
    similar = await prisma.listing.findMany({
      where: {
        status: "ENDED",
        finalSalePriceCents: listing.finalSalePriceCents,
        NOT: { id: listing.id },
      },
      take: 8,
      select: { id: true, title: true, finalSalePriceCents: true },
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500">{listing.status}</p>
          <h1 className="text-3xl font-semibold text-zinc-900 dark:text-zinc-50">{listing.title}</h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Seller: {listing.seller.name ?? "Private"}
          </p>
        </div>
        {session?.user && !isSeller ? (
          <WatchlistButton listingId={listing.id} />
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {listing.images.map((im) => (
          <div key={im.id} className="overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/uploads/${im.path}`} alt="" className="h-full w-full object-contain" />
          </div>
        ))}
      </div>

      <div className="prose prose-zinc dark:prose-invert max-w-none">
        <p className="whitespace-pre-wrap">{listing.description}</p>
      </div>

      {listing.status === "LIVE" && listing.endsAt ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Ends {new Date(listing.endsAt).toLocaleString()}
          {listing.reserveCents != null
            ? ` · Reserve $${(listing.reserveCents / 100).toFixed(2)}`
            : ""}
        </p>
      ) : null}

      {open && session?.user && !isSeller ? (
        <BidForm listingId={listing.id} minBidCents={minBid} />
      ) : null}

      {open && !session?.user ? (
        <p className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-zinc-700 dark:bg-zinc-900/50">
          <Link href="/login" className="font-medium text-amber-700 hover:underline dark:text-amber-500">
            Sign in
          </Link>{" "}
          to place a bid.
        </p>
      ) : null}

      {isSeller ? (
        <p className="text-sm text-zinc-500">
          <Link href={`/dashboard/listings/${listing.id}/edit`} className="text-amber-700 hover:underline">
            Manage listing
          </Link>
        </p>
      ) : null}

      {listing.status === "ENDED" ? (
        <div className="space-y-2 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <p className="font-medium text-zinc-900 dark:text-zinc-50">Auction ended</p>
          {listing.finalSalePriceCents != null ? (
            <p className="text-zinc-700 dark:text-zinc-300">
              Sold for ${(listing.finalSalePriceCents / 100).toFixed(2)} (hammer price recorded for similar
              sales).
            </p>
          ) : (
            <p className="text-zinc-700 dark:text-zinc-300">
              No sale — reserve not met or no qualifying bids.
            </p>
          )}
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            <strong>Payment & pickup (MVP):</strong> arrange directly with the other party. Can-Sell does not
            process card payments in this build.
          </p>
        </div>
      ) : null}

      {similar.length > 0 ? (
        <section className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
          <h2 className="font-semibold text-amber-950 dark:text-amber-100">Similar sales (same price)</h2>
          <ul className="mt-2 list-inside list-disc text-sm text-amber-950/90 dark:text-amber-100/90">
            {similar.map((s) => (
              <li key={s.id}>
                <Link href={`/listings/${s.id}`} className="hover:underline">
                  {s.title}
                </Link>{" "}
                — ${((s.finalSalePriceCents ?? 0) / 100).toFixed(2)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Recent bids</h2>
        <ul className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {listing.bids.length === 0 ? (
            <li>No bids yet.</li>
          ) : (
            listing.bids.map((b) => (
              <li key={b.id}>
                ${(b.amountCents / 100).toFixed(2)} — {b.bidder.name ?? "Bidder"}
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
