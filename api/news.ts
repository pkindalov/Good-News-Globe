// api/news.ts
// Minimal serverless proxy for NewsAPI — no @vercel/node import required.
// This file will be picked up by Vercel as /api/news when deployed.

const HTTP_ERROR_STATUS_MIN = 400;

export default async function handler(req, res) {
  try {
    const {
      country = "us",
      q: searchQuery,
      pageSize = "100",
      language,
      from: fromDate,
      to: toDate,
    } = (req.query || {}) as Record<string, string>;

    const key = process.env.NEWSAPI_KEY;
    if (!key) {
      console.error("api/news: NEWSAPI_KEY is not configured");
      return res.status(500).json({ error: "Internal server error" });
    }

    const endpoint = searchQuery ? "everything" : "top-headlines";
    const url = new URL(`https://newsapi.org/v2/${endpoint}`);

    if (searchQuery) url.searchParams.set("q", searchQuery);
    else url.searchParams.set("country", country);

    url.searchParams.set("pageSize", pageSize);
    if (language) url.searchParams.set("language", language);
    if (fromDate) url.searchParams.set("from", fromDate);
    if (toDate) url.searchParams.set("to", toDate);

    url.searchParams.set("apiKey", key);

    const upstreamResponse = await fetch(url.toString());
    const responseText = await upstreamResponse.text();

    // Short cache on Vercel edge to mitigate rate limits
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");

    if (upstreamResponse.status >= HTTP_ERROR_STATUS_MIN) {
      console.error(`api/news: upstream responded ${upstreamResponse.status}:`, responseText);
      return res.status(upstreamResponse.status).json({ error: "Upstream news request failed" });
    }

    return res.status(upstreamResponse.status).send(responseText);
  } catch (err: unknown) {
    console.error("api/news error:", err);
    return res && res.status
      ? res.status(500).json({ error: "Internal server error" })
      : null;
  }
}
