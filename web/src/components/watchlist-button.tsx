/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

"use client";

import { useState } from "react";

export function WatchlistButton({ listingId }: { listingId: string }) {
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function add() {
    setErr(null);
    const res = await fetch(`/api/listings/${listingId}/watch`, { method: "POST" });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setErr(data.error ?? "Could not add to watchlist");
      return;
    }
    setDone(true);
  }

  if (done) {
    return <span className="text-sm text-green-700 dark:text-green-400">On your watchlist</span>;
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => void add()}
        className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-900"
      >
        Add to watchlist
      </button>
      {err ? <span className="text-xs text-red-600">{err}</span> : null}
    </div>
  );
}
