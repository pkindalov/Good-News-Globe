import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Index from "./Index";
import { fetchNews } from "@/services/newsService";
import { NewsArticle } from "@/interfaces/news-article";

vi.mock("@/services/newsService", () => ({
  fetchNews: vi.fn(),
}));

const toastMock = vi.fn();
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: toastMock }),
}));

function makeArticle(index: number): NewsArticle {
  return {
    title: `Positive story number ${index}`,
    description: "Something good happened.",
    url: `https://example.com/${index}`,
    source: "Example",
    publishedAt: new Date().toISOString(),
    country: "United States",
    sentimentScore: 10 - index,
  };
}

function renderIndex() {
  return render(
    <MemoryRouter>
      <Index />
    </MemoryRouter>
  );
}

// The country flag icon is driven by a plain React re-render (unlike the
// Headless UI Combobox's own internal input-value DOM sync), so it's a
// reliable signal that the preselected country has landed in state.
async function waitForCountryPreselected(container: HTMLElement) {
  await waitFor(() => {
    expect(container.querySelector(".fi-us")).toBeInTheDocument();
  });
}

describe("Index page", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_DEFAULT_COUNTRY", "us");
    toastMock.mockClear();
    vi.mocked(fetchNews).mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("shows the initial prompt before any search has been made", async () => {
    renderIndex();

    expect(
      await screen.findByText("Ready to discover good news?")
    ).toBeInTheDocument();
  });

  it("preselects the country from VITE_DEFAULT_COUNTRY and enables search", async () => {
    const { container } = renderIndex();

    await waitForCountryPreselected(container);
    expect(screen.getByRole("button", { name: /Find Good News/i })).toBeEnabled();
  });

  it("searches, displays results and shows a success toast", async () => {
    vi.mocked(fetchNews).mockResolvedValue([makeArticle(1), makeArticle(2)]);
    const user = userEvent.setup();
    const { container } = renderIndex();

    await waitForCountryPreselected(container);
    await user.click(screen.getByRole("button", { name: /Find Good News/i }));

    expect(await screen.findByText("Positive story number 1")).toBeInTheDocument();
    expect(screen.getByText("Positive story number 2")).toBeInTheDocument();
    expect(screen.getByText("2 positive news articles found")).toBeInTheDocument();
    expect(fetchNews).toHaveBeenCalledWith("us", 7);

    await waitFor(() =>
      expect(toastMock).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Success!",
          description: "Found 2 positive news articles.",
        })
      )
    );
  });

  it("shows the empty state and a toast when no articles are found", async () => {
    vi.mocked(fetchNews).mockResolvedValue([]);
    const user = userEvent.setup();
    const { container } = renderIndex();

    await waitForCountryPreselected(container);
    await user.click(screen.getByRole("button", { name: /Find Good News/i }));

    expect(await screen.findByText("No positive news found")).toBeInTheDocument();
    await waitFor(() =>
      expect(toastMock).toHaveBeenCalledWith(
        expect.objectContaining({ title: "No positive news found" })
      )
    );
  });

  it("shows an error toast when fetchNews rejects", async () => {
    vi.mocked(fetchNews).mockRejectedValue(new Error("boom"));
    const user = userEvent.setup();
    const { container } = renderIndex();

    await waitForCountryPreselected(container);
    await user.click(screen.getByRole("button", { name: /Find Good News/i }));

    await waitFor(() =>
      expect(toastMock).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Error", variant: "destructive" })
      )
    );
  });

  it("paginates results across pages of the default page size", async () => {
    vi.mocked(fetchNews).mockResolvedValue(
      Array.from({ length: 10 }, (_, i) => makeArticle(i + 1))
    );
    const user = userEvent.setup();
    const { container } = renderIndex();

    await waitForCountryPreselected(container);
    await user.click(screen.getByRole("button", { name: /Find Good News/i }));

    await screen.findByText("Positive story number 1");
    expect(screen.getByText("Positive story number 9")).toBeInTheDocument();
    expect(screen.queryByText("Positive story number 10")).not.toBeInTheDocument();

    const nav = screen.getByRole("navigation", { name: /Pagination/i });
    await user.click(within(nav).getByRole("button", { name: "Next" }));

    expect(await screen.findByText("Positive story number 10")).toBeInTheDocument();
    expect(screen.queryByText("Positive story number 1")).not.toBeInTheDocument();
  });

  it("resets filters, clears results and shows a reset toast", async () => {
    vi.mocked(fetchNews).mockResolvedValue([makeArticle(1)]);
    const user = userEvent.setup();
    const { container } = renderIndex();

    await waitForCountryPreselected(container);
    await user.click(screen.getByRole("button", { name: /Find Good News/i }));
    await screen.findByText("Positive story number 1");

    await user.click(screen.getByRole("button", { name: /Reset filters/i }));

    expect(screen.getByText("Ready to discover good news?")).toBeInTheDocument();
    expect(container.querySelector(".fi-us")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Find Good News/i })).toBeDisabled();
    expect(toastMock).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Filters reset" })
    );
  });
});
