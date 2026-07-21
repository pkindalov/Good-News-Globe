import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CountrySelect } from "./CountrySelect";

describe("CountrySelect", () => {
  it("displays the Global label when value is 'global'", () => {
    render(<CountrySelect value="global" onChange={() => {}} />);
    expect(screen.getByRole("combobox")).toHaveValue("Global (All World)");
  });

  it("displays the country name and code when a country is selected", () => {
    render(<CountrySelect value="us" onChange={() => {}} />);
    expect(screen.getByRole("combobox")).toHaveValue("United States (US)");
  });

  it("shows an empty input when no value is selected", () => {
    render(<CountrySelect value="" onChange={() => {}} />);
    expect(screen.getByRole("combobox")).toHaveValue("");
  });

  it("filters the option list as the user types", async () => {
    const user = userEvent.setup();
    render(<CountrySelect value="" onChange={() => {}} />);

    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.type(input, "France");

    expect(screen.getByText("France")).toBeInTheDocument();
    expect(screen.queryByText("Bulgaria")).not.toBeInTheDocument();
  });

  it("always keeps the Global option visible even while filtering", async () => {
    const user = userEvent.setup();
    render(<CountrySelect value="" onChange={() => {}} />);

    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.type(input, "France");

    expect(screen.getByText("Global (All World)")).toBeInTheDocument();
  });

  it("shows a no-match message when the query matches nothing", async () => {
    const user = userEvent.setup();
    render(<CountrySelect value="" onChange={() => {}} />);

    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.type(input, "zzzznotacountry");

    expect(screen.getByText(/No countries match/i)).toBeInTheDocument();
  });

  it("calls onChange with the selected country's code", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CountrySelect value="" onChange={onChange} />);

    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.type(input, "France");
    await user.click(screen.getByText("France"));

    expect(onChange).toHaveBeenCalledWith("fr");
  });

  it("calls onChange with 'global' when the Global option is selected", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CountrySelect value="us" onChange={onChange} />);

    await user.click(screen.getByRole("button"));
    await user.click(screen.getByText("Global (All World)"));

    expect(onChange).toHaveBeenCalledWith("global");
  });
});
