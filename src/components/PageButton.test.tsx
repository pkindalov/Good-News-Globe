import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PageButton from "./PageButton";

describe("PageButton", () => {
  it("renders the page number", () => {
    render(<PageButton page={3} onClick={() => {}} />);
    expect(screen.getByRole("button", { name: "3" })).toBeInTheDocument();
  });

  it("marks the button as the current page when active", () => {
    render(<PageButton page={2} active onClick={() => {}} />);
    expect(screen.getByRole("button", { name: "2" })).toHaveAttribute("aria-current", "page");
  });

  it("does not mark the button as current when inactive", () => {
    render(<PageButton page={2} onClick={() => {}} />);
    expect(screen.getByRole("button", { name: "2" })).not.toHaveAttribute("aria-current");
  });

  it("calls onClick with the page number when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<PageButton page={5} onClick={onClick} />);

    await user.click(screen.getByRole("button", { name: "5" }));

    expect(onClick).toHaveBeenCalledWith(5);
  });
});
