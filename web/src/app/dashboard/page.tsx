/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import Link from "next/link";
import { auth } from "@/auth";

export default async function DashboardPage() {
  const session = await auth();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Hello{session?.user?.name ? `, ${session.user.name}` : ""}
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Manage your listings, photos, and auction schedules.
      </p>
      <Link
        href="/dashboard/listings"
        className="inline-flex rounded-lg bg-amber-600 px-4 py-2 font-medium text-white hover:bg-amber-700"
      >
        My listings
      </Link>
    </div>
  );
}
