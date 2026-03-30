/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import Link from "next/link";
import { NewListingForm } from "@/components/new-listing-form";

export default function NewListingPage() {
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">New listing</h1>
      <NewListingForm />
      <p className="text-sm text-zinc-500">
        <Link href="/dashboard/listings" className="text-amber-700 hover:underline dark:text-amber-500">
          ← Back to my listings
        </Link>
      </p>
    </div>
  );
}
