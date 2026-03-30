/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import { describe, expect, it } from "vitest";
import { isActiveStatus, MAX_ACTIVE_LISTINGS } from "@/lib/listings";

describe("listings", () => {
  it("defines cap 255 (L-02)", () => {
    expect(MAX_ACTIVE_LISTINGS).toBe(255);
  });

  it("treats DRAFT and LIVE as active", () => {
    expect(isActiveStatus("DRAFT")).toBe(true);
    expect(isActiveStatus("LIVE")).toBe(true);
    expect(isActiveStatus("ENDED")).toBe(false);
  });
});
