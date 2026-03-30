/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import Link from "next/link";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-16">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Sign in</h1>
      <LoginForm />
      <p className="text-center text-sm text-zinc-600">
        No account?{" "}
        <Link href="/register" className="font-medium text-amber-700 hover:underline dark:text-amber-500">
          Register
        </Link>
      </p>
    </div>
  );
}
