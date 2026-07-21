import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NewsFilters } from "./NewsFilters";

function renderFilters(overrides: Partial<React.ComponentProps<typeof NewsFilters>> = {}) {
  const props = {
    selectedCountry: "us",
    selectedPeriod: "7",
    onCountryChange: vi.fn(),
    onPeriodChange: vi.fn(),
    onSearch: vi.fn(),
    isLoading: false,
    onReset: vi.fn(),
    ...overrides,
  };
  render(<NewsFilters {...props} />);
  return props;
}

describe("NewsFilters", () => {
  it("enables the search button once a country and period are selected", () => {
    renderFilters();
    expect(screen.getByRole("button", { name: /Find Good News/i })).toBeEnabled();
  });

  it("disables the search button when no country is selected", () => {
    renderFilters({ selectedCountry: "" });
    expect(screen.getByRole("button", { name: /Find Good News/i })).toBeDisabled();
  });

  it("disables the search button when no period is selected", () => {
    renderFilters({ selectedPeriod: "" });
    expect(screen.getByRole("button", { name: /Find Good News/i })).toBeDisabled();
  });

  it("disables both buttons while loading and shows searching state", () => {
    renderFilters({ isLoading: true });
    expect(screen.getByRole("button", { name: /Searching/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Reset filters/i })).toBeDisabled();
  });

  it("calls onSearch when the search button is clicked", async () => {
    const user = userEvent.setup();
    const props = renderFilters();

    await user.click(screen.getByRole("button", { name: /Find Good News/i }));

    expect(props.onSearch).toHaveBeenCalledTimes(1);
  });

  it("calls onReset when the reset button is clicked", async () => {
    const user = userEvent.setup();
    const props = renderFilters();

    await user.click(screen.getByRole("button", { name: /Reset filters/i }));

    expect(props.onReset).toHaveBeenCalledTimes(1);
  });
});
