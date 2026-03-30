/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

"use client";

import { useState } from "react";

/** Optional GPS read (requirements P-04): degrades if denied. */
export function GeolocationHint() {
  const [msg, setMsg] = useState<string | null>(null);

  function request() {
    if (!("geolocation" in navigator)) {
      setMsg("Geolocation is not available in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMsg(
          `Approximate area: ${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)} (used locally; not stored in MVP).`,
        );
      },
      () => {
        setMsg("Location unavailable — you can still browse all listings.");
      },
      { enableHighAccuracy: false, timeout: 10_000 },
    );
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-300">
      <p className="font-medium text-zinc-900 dark:text-zinc-100">Near you (optional)</p>
      <p className="mt-1 text-zinc-600 dark:text-zinc-400">
        Share coarse location to preview how we might filter local pickup later. Denied? No problem.
      </p>
      <button
        type="button"
        className="mt-3 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 shadow-sm ring-1 ring-zinc-200 hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-600"
        onClick={request}
      >
        Use my location
      </button>
      {msg ? <p className="mt-2 text-xs">{msg}</p> : null}
    </div>
  );
}
