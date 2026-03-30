/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-zinc-200 py-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
      <p>
        © {new Date().getFullYear()} Brighter Sight Inc. Can-Sell is free software under the GNU
        General Public License v3 (or later). Contact:{" "}
        <a className="text-amber-700 hover:underline dark:text-amber-500" href="mailto:info@brightersight.ca">
          info@brightersight.ca
        </a>
      </p>
    </footer>
  );
}
