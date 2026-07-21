import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { MOCK_ARTICLES } from "@/data/articles";

const originalLocation = window.location;

function setHostname(hostname: string) {
  Object.defineProperty(window, "location", {
    value: { ...originalLocation, hostname, origin: `https://${hostname}` },
    writable: true,
    configurable: true,
  });
}

function restoreLocation() {
  Object.defineProperty(window, "location", {
    value: originalLocation,
    writable: true,
    configurable: true,
  });
}

function apiArticle(overrides: Record<string, unknown> = {}) {
  return {
    title: "Town celebrates amazing achievement",
    description: "Volunteers gathered for a wonderful and inspiring milestone.",
    url: "https://example.com/article",
    source: { name: "Example News" },
    publishedAt: new Date().toISOString(),
    urlToImage: "https://example.com/img.jpg",
    ...overrides,
  };
}

function mockFetchResponse(body: unknown, status = 200) {
  return {
    status,
    text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
  } as Response;
}

describe("newsService", () => {
  beforeEach(() => {
    setHostname("localhost");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    restoreLocation();
  });

  describe("fetchNews without an API key", () => {
    it("returns the mock articles with a sentiment score attached, without calling fetch", async () => {
      vi.stubEnv("VITE_NEWSAPI_KEY", "");
      const fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);

      const { fetchNews } = await import("./newsService");
      const result = await fetchNews("us", 7);

      expect(fetchMock).not.toHaveBeenCalled();
      expect(result).toHaveLength(MOCK_ARTICLES.length);
      result.forEach((article) => {
        expect(typeof article.sentimentScore).toBe("number");
      });
    });
  });

  describe("fetchNews with an API key", () => {
    it("calls NewsAPI directly when running on localhost", async () => {
      vi.stubEnv("VITE_NEWSAPI_KEY", "test-key");
      const fetchMock = vi.fn().mockResolvedValue(mockFetchResponse({ articles: [] }));
      vi.stubGlobal("fetch", fetchMock);

      const { fetchNews } = await import("./newsService");
      await fetchNews("us", 7);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const calledUrl = fetchMock.mock.calls[0][0] as string;
      expect(calledUrl).toContain("newsapi.org");
      expect(calledUrl).toContain("apiKey=test-key");
    });

    it("calls the server proxy when not running on localhost", async () => {
      setHostname("good-news-globe.example.com");
      vi.stubEnv("VITE_NEWSAPI_KEY", "test-key");
      const fetchMock = vi.fn().mockResolvedValue(mockFetchResponse({ articles: [] }));
      vi.stubGlobal("fetch", fetchMock);

      const { fetchNews } = await import("./newsService");
      await fetchNews("us", 7);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const calledUrl = fetchMock.mock.calls[0][0] as string;
      expect(calledUrl).toContain("/api/news");
      expect(calledUrl).not.toContain("apiKey");
    });

    it("falls back to mock articles when the request throws", async () => {
      vi.stubEnv("VITE_NEWSAPI_KEY", "test-key");
      const fetchMock = vi.fn().mockRejectedValue(new Error("network down"));
      vi.stubGlobal("fetch", fetchMock);

      const { fetchNews } = await import("./newsService");
      const result = await fetchNews("us", 7);

      expect(result).toHaveLength(MOCK_ARTICLES.length);
    });

    it("returns an empty list when the response body is not valid JSON", async () => {
      vi.stubEnv("VITE_NEWSAPI_KEY", "test-key");
      const fetchMock = vi.fn().mockResolvedValue(mockFetchResponse("not json"));
      vi.stubGlobal("fetch", fetchMock);

      const { fetchNews } = await import("./newsService");
      const result = await fetchNews("us", 7);

      expect(result).toEqual([]);
    });
  });

  describe("positivity filtering", () => {
    async function fetchWithArticles(country: string, days: number, articles: unknown[]) {
      vi.stubEnv("VITE_NEWSAPI_KEY", "test-key");
      const fetchMock = vi.fn().mockResolvedValue(mockFetchResponse({ articles }));
      vi.stubGlobal("fetch", fetchMock);

      const { fetchNews } = await import("./newsService");
      return fetchNews(country, days);
    }

    it("includes an article that is clearly positive and country-relevant", async () => {
      const result = await fetchWithArticles("bg", 7, [
        apiArticle({ title: "Bulgaria celebrates amazing achievement" }),
      ]);

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe("Bulgaria celebrates amazing achievement");
    });

    it("excludes an article whose sentiment score does not exceed the threshold", async () => {
      const result = await fetchWithArticles("global", 7, [
        apiArticle({ title: "Award given quietly", description: "" }),
      ]);

      expect(result).toEqual([]);
    });

    it("excludes an article with an overtly negative word in the title, even with high sentiment", async () => {
      const result = await fetchWithArticles("global", 7, [
        apiArticle({
          title: "War heroes celebrate amazing victory homecoming",
          description: "",
        }),
      ]);

      expect(result).toEqual([]);
    });

    it("excludes an article whose description signals negative topics (e.g. elections)", async () => {
      const result = await fetchWithArticles("global", 7, [
        apiArticle({
          title: "Town celebrates amazing achievement",
          description:
            "Local election results are being celebrated after a historic and wonderful turnout inspired many volunteers.",
        }),
      ]);

      expect(result).toEqual([]);
    });

    it("excludes an article whose title has no positive-context word", async () => {
      const result = await fetchWithArticles("global", 7, [
        apiArticle({
          title: "Local bakery delights customers with free bread",
          description: "",
        }),
      ]);

      expect(result).toEqual([]);
    });

    it("excludes a country-specific search result when the country is not a primary subject", async () => {
      const result = await fetchWithArticles("bg", 7, [
        apiArticle({
          title: "Town celebrates amazing achievement",
          description: "Volunteers gathered for a wonderful and inspiring milestone.",
        }),
      ]);

      expect(result).toEqual([]);
    });

    it("includes a country-specific result when the country is only named in the description opening", async () => {
      const result = await fetchWithArticles("bg", 7, [
        apiArticle({
          title: "Town celebrates amazing achievement",
          description: "Bulgaria's volunteers gathered for a wonderful and inspiring milestone.",
        }),
      ]);

      expect(result).toHaveLength(1);
    });

    it("does not require country relevance in global mode", async () => {
      const result = await fetchWithArticles("global", 7, [
        apiArticle({ title: "Town celebrates amazing achievement" }),
      ]);

      expect(result).toHaveLength(1);
    });

    it("excludes articles published before the cutoff date", async () => {
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 10);

      const result = await fetchWithArticles("global", 1, [
        apiArticle({
          title: "Old town celebrated amazing achievement",
          publishedAt: oldDate.toISOString(),
        }),
      ]);

      expect(result).toEqual([]);
    });

    it("sorts qualifying articles by sentiment score, most positive first", async () => {
      const result = await fetchWithArticles("global", 7, [
        apiArticle({
          title: "Team wins fantastic award for fun community day",
          description: "",
        }),
        apiArticle({
          title: "Volunteers celebrate amazing, wonderful, joyful, historic breakthrough",
          description: "An inspiring, hopeful, heartwarming, uplifting triumph for the whole community.",
        }),
      ]);

      expect(result).toHaveLength(2);
      expect(result[0].sentimentScore).toBeGreaterThanOrEqual(result[1].sentimentScore ?? 0);
      expect(result[0].title).toBe(
        "Volunteers celebrate amazing, wonderful, joyful, historic breakthrough"
      );
    });
  });
});
