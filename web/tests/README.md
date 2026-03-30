<!--
SPDX-License-Identifier: GPL-3.0-or-later
Copyright (C) 2026 Brighter Sight Inc.
Contact: info@brightersight.ca
-->

# Tests

Run from `web/`:

- **`npm test`** — Vitest unit tests (`tests/unit/**`)
- **`npm run test:e2e`** — Playwright (`../e2e/*.spec.ts` at repo root of `web/`)

## Layout

| Path | Purpose |
|------|---------|
| `tests/setup/vitest.setup.ts` | `@testing-library/jest-dom` matchers |
| `tests/unit/lib/` | Pure functions (`@/lib/*`) — no React |
| `tests/unit/components/` | React components (`@/components/*`) |
| `tests/…` | (E2E lives in `web/e2e/` by convention) |

Vitest is configured in `vitest.config.ts` (uses **jsdom** for all unit tests so `lib` and `components` share one environment).
