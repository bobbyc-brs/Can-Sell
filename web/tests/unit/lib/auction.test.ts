/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import { describe, expect, it } from "vitest";
import { isAuctionOpen, nextMinimumBidCents } from "@/lib/auction";

describe("auction", () => {
  it("nextMinimumBidCents uses starting bid when no bids", () => {
    expect(
      nextMinimumBidCents({
        startingBidCents: 500,
        bidIncrementCents: 100,
        currentHighBidCents: null,
      }),
    ).toBe(500);
  });

  it("nextMinimumBidCents adds increment after a high bid", () => {
    expect(
      nextMinimumBidCents({
        startingBidCents: 500,
        bidIncrementCents: 50,
        currentHighBidCents: 800,
      }),
    ).toBe(850);
  });

  it("isAuctionOpen requires LIVE and future endsAt", () => {
    const future = new Date(Date.now() + 60_000);
    expect(isAuctionOpen({ status: "LIVE", endsAt: future })).toBe(true);
    expect(isAuctionOpen({ status: "DRAFT", endsAt: future })).toBe(false);
    const past = new Date(Date.now() - 60_000);
    expect(isAuctionOpen({ status: "LIVE", endsAt: past })).toBe(false);
  });
});
