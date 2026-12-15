import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import handler from "./news";

function createRes() {
  return {
    statusCode: undefined as number | undefined,
    headers: {} as Record<string, string>,
    body: undefined as unknown,
    setHeader(name: string, value: string) {
      this.headers[name] = value;
    },
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
    send(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
}

describe("api/news handler", () => {
  const originalKey = process.env.NEWSAPI_KEY;

  beforeEach(() => {
    process.env.NEWSAPI_KEY = "server-key";
  });

  afterEach(() => {
    process.env.NEWSAPI_KEY = originalKey;
    vi.unstubAllGlobals();
  });

  it("returns a generic 500 when the server is missing NEWSAPI_KEY", async () => {
    delete process.env.NEWSAPI_KEY;
    const req = { query: {} };
    const res = createRes();

    await handler(req, res);

    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ error: "Internal server error" });
  });

  it("queries the everything endpoint when q is provided", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 200,
      text: async () => JSON.stringify({ articles: [] }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const req = { query: { q: "good news", language: "en", pageSize: "50" } };
    const res = createRes();

    await handler(req, res);

    const calledUrl = fetchMock.mock.calls[0][0] as string;
    expect(calledUrl).toContain("/v2/everything");
    expect(calledUrl).toContain("q=good+news");
    expect(calledUrl).toContain("language=en");
    expect(calledUrl).toContain("pageSize=50");
    expect(calledUrl).toContain("apiKey=server-key");
    expect(res.statusCode).toBe(200);
    expect(res.headers["Cache-Control"]).toBe("s-maxage=60, stale-while-revalidate=300");
  });

  it("queries the top-headlines endpoint by country when q is absent", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 200,
      text: async () => JSON.stringify({ articles: [] }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const req = { query: { country: "bg" } };
    const res = createRes();

    await handler(req, res);

    const calledUrl = fetchMock.mock.calls[0][0] as string;
    expect(calledUrl).toContain("/v2/top-headlines");
    expect(calledUrl).toContain("country=bg");
  });

  it("defaults to the us top-headlines when no country or q is given", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 200,
      text: async () => JSON.stringify({ articles: [] }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const req = { query: {} };
    const res = createRes();

    await handler(req, res);

    const calledUrl = fetchMock.mock.calls[0][0] as string;
    expect(calledUrl).toContain("country=us");
  });

  it("relays the upstream status code but hides the upstream error body", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      status: 429,
      text: async () => JSON.stringify({ error: "rate limited" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const req = { query: {} };
    const res = createRes();

    await handler(req, res);

    expect(res.statusCode).toBe(429);
    expect(res.body).toEqual({ error: "Upstream news request failed" });
    expect(res.headers["Cache-Control"]).toBe("s-maxage=60, stale-while-revalidate=300");
  });

  it("returns 500 when fetch throws", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("network down"));
    vi.stubGlobal("fetch", fetchMock);

    const req = { query: {} };
    const res = createRes();

    await handler(req, res);

    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ error: "Internal server error" });
  });
});
