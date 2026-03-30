/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type ImageRow = { id: string; path: string; sortOrder: number };

type ListingPayload = {
  id: string;
  title: string;
  description: string;
  status: string;
  startingBidCents: number;
  bidIncrementCents: number;
  reserveCents: number | null;
  endsAt: string | null;
  images: ImageRow[];
};

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ListingEditForm({ listing }: { listing: ListingPayload }) {
  const router = useRouter();
  const [title, setTitle] = useState(listing.title);
  const [description, setDescription] = useState(listing.description);
  const [startingBidDollars, setStartingBidDollars] = useState(
    String((listing.startingBidCents / 100).toFixed(2)),
  );
  const [incrementDollars, setIncrementDollars] = useState(
    String((listing.bidIncrementCents / 100).toFixed(2)),
  );
  const [reserveDollars, setReserveDollars] = useState(
    listing.reserveCents != null ? String((listing.reserveCents / 100).toFixed(2)) : "",
  );
  const defaultEnds = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return toLocalInput(d.toISOString());
  }, []);
  const [endsAtLocal, setEndsAtLocal] = useState(
    listing.endsAt ? toLocalInput(listing.endsAt) : defaultEnds,
  );
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function saveDraft(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setPending(true);
    try {
      const startingBidCents = Math.round(Number.parseFloat(startingBidDollars) * 100);
      const bidIncrementCents = Math.round(Number.parseFloat(incrementDollars) * 100);
      const reserveCents =
        reserveDollars.trim() === ""
          ? null
          : Math.round(Number.parseFloat(reserveDollars) * 100);
      if (!Number.isFinite(startingBidCents) || startingBidCents < 1) {
        setErr("Invalid starting bid.");
        return;
      }
      if (!Number.isFinite(bidIncrementCents) || bidIncrementCents < 1) {
        setErr("Invalid bid increment.");
        return;
      }
      const res = await fetch(`/api/listings/${listing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          startingBidCents,
          bidIncrementCents,
          reserveCents,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErr(data.error ?? "Save failed");
        return;
      }
      setMsg("Saved.");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  async function upload(file: File) {
    setErr(null);
    const fd = new FormData();
    fd.set("file", file);
    const res = await fetch(`/api/listings/${listing.id}/images`, {
      method: "POST",
      body: fd,
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setErr(data.error ?? "Upload failed");
      return;
    }
    router.refresh();
  }

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!endsAtLocal) {
      setErr("Choose an end time.");
      return;
    }
    const ends = new Date(endsAtLocal);
    if (!(ends.getTime() > Date.now())) {
      setErr("End time must be in the future.");
      return;
    }
    setPending(true);
    try {
      const res = await fetch(`/api/listings/${listing.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endsAt: ends.toISOString(),
          startsAt: new Date().toISOString(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErr(data.error ?? "Publish failed");
        return;
      }
      router.push(`/listings/${listing.id}`);
    } finally {
      setPending(false);
    }
  }

  const isDraft = listing.status === "DRAFT";

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Edit listing</h1>
        <p className="text-sm text-zinc-500">Status: {listing.status}</p>
      </div>

      <form onSubmit={saveDraft} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={!isDraft}
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={!isDraft}
            rows={6}
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium">Starting bid ($)</label>
            <input
              type="number"
              step="0.01"
              value={startingBidDollars}
              onChange={(e) => setStartingBidDollars(e.target.value)}
              disabled={!isDraft}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Min increment ($)</label>
            <input
              type="number"
              step="0.01"
              value={incrementDollars}
              onChange={(e) => setIncrementDollars(e.target.value)}
              disabled={!isDraft}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Reserve ($, optional)</label>
            <input
              type="number"
              step="0.01"
              value={reserveDollars}
              onChange={(e) => setReserveDollars(e.target.value)}
              disabled={!isDraft}
              placeholder="None"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
            />
          </div>
        </div>
        {err ? <p className="text-sm text-red-600">{err}</p> : null}
        {msg ? <p className="text-sm text-green-700">{msg}</p> : null}
        {isDraft ? (
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Save draft
          </button>
        ) : null}
      </form>

      {isDraft ? (
        <section className="space-y-3">
          <h2 className="text-lg font-medium">Photos</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">JPEG, PNG, or WebP up to 5MB each.</p>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f);
              e.target.value = "";
            }}
          />
          <ul className="flex flex-wrap gap-2">
            {listing.images.map((im) => (
              <li key={im.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/uploads/${im.path}`}
                  alt=""
                  className="h-24 w-24 rounded-lg object-cover"
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {isDraft && listing.images.length > 0 ? (
        <form onSubmit={publish} className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
          <h2 className="text-lg font-medium text-amber-950 dark:text-amber-100">Go live</h2>
          <p className="text-sm text-amber-900/80 dark:text-amber-200/90">
            Auction starts now and ends at the time you pick (local time).
          </p>
          <div>
            <label className="block text-sm font-medium">End time</label>
            <input
              type="datetime-local"
              value={endsAtLocal}
              onChange={(e) => setEndsAtLocal(e.target.value)}
              className="mt-1 rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-amber-600 px-4 py-2 font-medium text-white hover:bg-amber-700 disabled:opacity-50"
          >
            Publish auction
          </button>
        </form>
      ) : null}
    </div>
  );
}
