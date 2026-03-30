/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import { test, expect } from "@playwright/test";

test("home shows primary CTAs", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Browse live auctions/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Create account/i })).toBeVisible();
});

test("health API returns ok", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.ok()).toBeTruthy();
  const json = (await res.json()) as { ok?: boolean };
  expect(json.ok).toBe(true);
});

test("register via API then login reaches dashboard", async ({ page, request }) => {
  const email = `e2e-${Date.now()}@example.com`;
  const reg = await request.post("/api/auth/register", {
    data: { email, password: "password12345" },
  });
  expect(reg.ok()).toBeTruthy();

  await page.goto("/login");
  await page.getByLabel(/Email/i).fill(email);
  await page.getByLabel(/^Password/).fill("password12345");
  await page.getByRole("button", { name: /Sign in/i }).click();
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
});
