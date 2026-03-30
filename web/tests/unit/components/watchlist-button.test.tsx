/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WatchlistButton } from "@/components/watchlist-button";

describe("WatchlistButton", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("POSTs watch and shows success state", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<WatchlistButton listingId="listing-1" />);
    await user.click(screen.getByRole("button", { name: /add to watchlist/i }));

    await waitFor(() => {
      expect(screen.getByText(/on your watchlist/i)).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledWith("/api/listings/listing-1/watch", { method: "POST" });
  });

  it("shows error when POST fails", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: "nope" }),
      }),
    );

    render(<WatchlistButton listingId="listing-2" />);
    await user.click(screen.getByRole("button", { name: /add to watchlist/i }));

    await waitFor(() => {
      expect(screen.getByText("nope")).toBeInTheDocument();
    });
  });
});
