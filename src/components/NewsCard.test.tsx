import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NewsCard } from "./NewsCard";
import { NewsArticle } from "@/interfaces/news-article";

function baseArticle(overrides: Partial<NewsArticle> = {}): NewsArticle {
  return {
    title: "Community celebrates amazing achievement",
    description: "Volunteers gathered for a wonderful milestone.",
    url: "https://example.com/article",
    source: "Example News",
    publishedAt: "2026-01-15T00:00:00.000Z",
    country: "Bulgaria",
    ...overrides,
  };
}

describe("NewsCard", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the article title, description, source and formatted date", () => {
    render(<NewsCard article={baseArticle()} />);

    expect(screen.getByText("Community celebrates amazing achievement")).toBeInTheDocument();
    expect(screen.getByText("Volunteers gathered for a wonderful milestone.")).toBeInTheDocument();
    expect(screen.getByText("Example News")).toBeInTheDocument();
    expect(screen.getByText("Jan 15, 2026")).toBeInTheDocument();
  });

  it("renders the article's country, defaulting to Global when absent", () => {
    render(<NewsCard article={baseArticle({ country: undefined })} />);
    expect(screen.getByText("Global")).toBeInTheDocument();
  });

  it("shows a positive badge for a positive sentiment score", () => {
    render(<NewsCard article={baseArticle({ sentimentScore: 5 })} />);
    expect(screen.getByText("Positive News")).toBeInTheDocument();
  });

  it("shows a negative badge for a negative sentiment score", () => {
    render(<NewsCard article={baseArticle({ sentimentScore: -5 })} />);
    expect(screen.getByText("Negative News")).toBeInTheDocument();
  });

  it("shows a neutral badge for a zero sentiment score", () => {
    render(<NewsCard article={baseArticle({ sentimentScore: 0 })} />);
    expect(screen.getByText("Neutral News")).toBeInTheDocument();
  });

  it("links to the original article", () => {
    render(<NewsCard article={baseArticle()} />);
    const link = screen.getByRole("link", { name: /Read Original/i });
    expect(link).toHaveAttribute("href", "https://example.com/article");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("opens Google Translate with the article text when Translate is clicked", async () => {
    const user = userEvent.setup();
    const openMock = vi.fn();
    vi.stubGlobal("open", openMock);

    render(<NewsCard article={baseArticle()} />);
    await user.click(screen.getByRole("button", { name: /Translate/i }));

    expect(openMock).toHaveBeenCalledTimes(1);
    const [url, target, features] = openMock.mock.calls[0];
    expect(url).toContain("https://translate.google.com/?sl=auto&tl=en&text=");
    expect(url).toContain(encodeURIComponent("Community celebrates amazing achievement"));
    expect(target).toBe("_blank");
    expect(features).toBe("noopener,noreferrer");
  });

  it("does not render an image block when urlToImage is absent", () => {
    const { container } = render(<NewsCard article={baseArticle()} />);
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });

  it("renders an image when urlToImage is present", () => {
    render(<NewsCard article={baseArticle({ urlToImage: "https://example.com/img.jpg" })} />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "https://example.com/img.jpg");
  });
});
