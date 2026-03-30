/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import path from "path";
import { fileURLToPath } from "url";
import type { NextConfig } from "next";

const appDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  /** Lets Playwright hit `next dev` on 127.0.0.1 without cross-origin dev warnings. */
  allowedDevOrigins: ["127.0.0.1"],
  /** Use `web/` as Turbopack root when a parent directory has its own package-lock (e.g. Husky at repo root). */
  turbopack: {
    root: appDir,
  },
};

export default nextConfig;
