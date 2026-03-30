/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Copyright (C) 2026 Brighter Sight Inc.
 * Contact: info@brightersight.ca
 */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "@/components/site-footer";

describe("SiteFooter", () => {
  it("shows copyright, GPL mention, and contact mailto link", () => {
    render(<SiteFooter />);
    expect(screen.getByText(/Brighter Sight Inc/i)).toBeInTheDocument();
    expect(screen.getByText(/GNU General Public License/i)).toBeInTheDocument();
    const mail = screen.getByRole("link", { name: /info@brightersight\.ca/i });
    expect(mail).toHaveAttribute("href", "mailto:info@brightersight.ca");
  });
});
