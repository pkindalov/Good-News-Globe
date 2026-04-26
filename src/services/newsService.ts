import Sentiment from "sentiment";
import { NEGATIVE_WORDS, POSITIVE_WORDS, DESCRIPTION_SIGNAL_WORDS } from "@/data/words";
import { MOCK_ARTICLES } from "@/data/articles";
import { NewsArticle } from "@/interfaces/news-article";
import { NewsApiResponse } from "@/types/news-api-response";
import { countryMap } from "@/data/countries";

const sentiment = new Sentiment();
const POS_THRESHOLD = 3; // requires a clearly positive sentiment score

// Pre-compile word-boundary regexes so matching is exact (not substring)
const NEGATIVE_RE = NEGATIVE_WORDS.map((w) => new RegExp(`\\b${w}\\b`, "i"));
const POSITIVE_RE = POSITIVE_WORDS.map((w) => new RegExp(`\\b${w}\\b`, "i"));
const DESCRIPTION_SIGNAL_RE = DESCRIPTION_SIGNAL_WORDS.map((w) => new RegExp(`\\b${w}\\b`, "i"));
const NEWS_API_URL = "https://newsapi.org/v2/everything";
const PROXY_URL = "/api/news";

// Terms added to the NewsAPI query to pre-filter toward positive stories at the source.
// NewsAPI applies this to title + description + content, so it significantly reduces
// the number of war/crime/disaster articles that come back.
const POSITIVE_SEARCH_TERMS = [
  "achievement", "award", "innovation", "festival", "science",
  "education", "community", "progress", "discovery", "technology",
  "culture", "health", "music", "sports", "champion", "volunteer",
  "charity", "celebrate", "breakthrough", "research", "hope",
  "success", "launch", "art", "scholarship", "sustainability",
].join(" OR ");

function getKey(): string | undefined {
  return import.meta.env?.VITE_NEWSAPI_KEY;
}

// Optional client env flag: when true, always use the server proxy even in dev
const VITE_USE_SERVER_PROXY = import.meta.env?.VITE_USE_SERVER_PROXY === "true";

function looksOvertlyNegative(text: string) {
  return NEGATIVE_RE.some((re) => re.test(text));
}

function hasPositiveContext(text: string) {
  return POSITIVE_RE.some((re) => re.test(text));
}

function descriptionSignalsNegative(description: string): boolean {
  const excerpt = description.slice(0, 200);
  return DESCRIPTION_SIGNAL_RE.some((re) => re.test(excerpt));
}

// Require the country to be a primary subject, not a passing reference.
// Checks title first, then the opening of the description (first 300 chars).
function isCountryRelevant(title: string, description: string, countryName: string): boolean {
  const needle = countryName.toLowerCase();
  if (title.toLowerCase().includes(needle)) return true;
  return description.slice(0, 300).toLowerCase().includes(needle);
}

function countryToName(code: string) {
  return countryMap[code?.toLowerCase()] ?? undefined;
}

async function fetchFromNewsApi(country: string, days: number) {
  const isGlobal = !country || country === "global";
  const countryName = isGlobal ? null : (countryToName(country) || country);
  const newsApiUrl = new URL(NEWS_API_URL);
  newsApiUrl.searchParams.set("q", countryName
    ? `"${countryName}" AND (${POSITIVE_SEARCH_TERMS})`
    : POSITIVE_SEARCH_TERMS // global mode — no country filter
  );
  newsApiUrl.searchParams.set("language", "en");
  newsApiUrl.searchParams.set("pageSize", "100");

  // decide whether to call direct NewsAPI (dev) or use server proxy (/api/news)
  const isLocalhost =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1");

  const viteKey = getKey();
  const allowDirectDev = Boolean(
    isLocalhost && viteKey && !VITE_USE_SERVER_PROXY
  );

  // perform fetch
  let resp: Response;
  if (allowDirectDev) {
    newsApiUrl.searchParams.set("apiKey", viteKey!);
    resp = await fetch(newsApiUrl.toString());
  } else {
    const proxy = new URL(PROXY_URL, window.location.origin);
    proxy.searchParams.set("q", countryName
      ? `"${countryName}" AND (${POSITIVE_SEARCH_TERMS})`
      : POSITIVE_SEARCH_TERMS // global mode — no country filter
    );
    proxy.searchParams.set("language", "en");
    proxy.searchParams.set("pageSize", "100");
    resp = await fetch(proxy.toString());
  }

  const text = await resp.text();

  let body: unknown = text;
  try {
    body = JSON.parse(text) as NewsApiResponse;
  } catch (e) {
    console.error(
      "Failed to parse NewsAPI or proxy response as JSON:",
      String(e)
    );
  }

  let raw: unknown[] = [];
  if (typeof body === "object" && body !== null && "articles" in body) {
    const maybeArticles = (body as NewsApiResponse).articles;
    if (Array.isArray(maybeArticles)) {
      raw = maybeArticles;
    }
  }

  const date = new Date();
  // Set the date back by 'days'
  date.setDate(date.getDate() - Math.max(0, days));
  // Zero out the hours/minutes/seconds to get the start of that day
  date.setHours(0, 0, 0, 0);
  const cutoff = date.getTime();

  const processedNews = raw
    .map((item: unknown) => {
      if (typeof item !== "object" || item === null) return null;
      const article = item as Record<string, unknown>;

      const title = typeof article.title === "string" ? article.title : "";
      const description =
        typeof article.description === "string" ? article.description : "";
      const publishedAt =
        typeof article.publishedAt === "string"
          ? article.publishedAt
          : new Date().toISOString();
      const url = typeof article.url === "string" ? article.url : "";

      let sourceName = "";
      const src = article.source;
      if (typeof src === "object" && src !== null) {
        const maybeName = (src as Record<string, unknown>).name;
        if (typeof maybeName === "string") sourceName = maybeName;
      } else if (typeof src === "string") {
        sourceName = src;
      }

      const urlToImage =
        typeof article.urlToImage === "string" ? article.urlToImage : undefined;

      const textForScore = `${title} ${description}`;
      const score = sentiment.analyze(textForScore).score;

      return {
        title,
        description,
        url,
        source: sourceName,
        publishedAt,
        urlToImage,
        country: isGlobal ? undefined : (countryToName(country) || country),
        sentimentScore: score,
      } as NewsArticle;
    })
    .filter(
      (news): news is NewsArticle =>
        news !== null && new Date(news.publishedAt).getTime() >= cutoff
    );

  const positivesNews = processedNews
    .filter((news) => {
      // For country-specific searches, require the country to appear in the
      // title or the opening of the description so it's a primary subject,
      // not a passing mention buried at the end of the article.
      if (!isGlobal && countryName && !isCountryRelevant(news.title, news.description, countryName)) {
        return false;
      }
      return (
        (news.sentimentScore ?? 0) > POS_THRESHOLD &&
        !looksOvertlyNegative(news.title) &&
        !descriptionSignalsNegative(news.description) &&
        hasPositiveContext(news.title)
      );
    })
    // Most positive articles first
    .sort((a, b) => (b.sentimentScore ?? 0) - (a.sentimentScore ?? 0));

  return positivesNews;
}

export const fetchNews = async (
  country: string,
  days: number
): Promise<NewsArticle[]> => {
  const countryLowercase = country ? country.toLowerCase() : "us";
  const key = getKey();

  // If no VITE key (local) AND you don't have a proxy running, return mock
  // Note: even if VITE key exists, we may still prefer proxy (controlled above)
  if (!key && typeof window !== "undefined") {
    // quick fallback - attach sentimentScore so UI shows useful info
    return MOCK_ARTICLES.map((mockNews) => ({
      ...mockNews,
      sentimentScore: sentiment.analyze(
        mockNews.title + " " + mockNews.description
      ).score,
    }));
  }

  try {
    return await fetchFromNewsApi(countryLowercase, days);
  } catch (err) {
    console.error("newsService fetch error:", err);
    // fallback to mock so UI still responds
    return MOCK_ARTICLES.map((mockNews) => ({
      ...mockNews,
      sentimentScore: sentiment.analyze(
        mockNews.title + " " + mockNews.description
      ).score,
    }));
  }
};
