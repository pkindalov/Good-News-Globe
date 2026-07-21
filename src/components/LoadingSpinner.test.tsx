import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LoadingSpinner } from "./LoadingSpinner";

describe("LoadingSpinner", () => {
  it("renders the loading copy", () => {
    render(<LoadingSpinner />);
    expect(screen.getByText("Finding positive news...")).toBeInTheDocument();
    expect(screen.getByText("Analyzing articles for uplifting content")).toBeInTheDocument();
  });
});
