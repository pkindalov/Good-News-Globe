# Good News Globe

A web app that surfaces positive, uplifting news and filters out war/crime/disaster coverage — by country or globally, for the last 3, 7, or 30 days.

Live demo: https://good-news-globe.vercel.app

![Good News Globe Screenshot](./src/assets/screenshot.png)

## How the filtering actually works

This is the part worth understanding, since "sentiment analysis" undersells it — filtering happens in three stages, in [`src/services/newsService.ts`](./src/services/newsService.ts):

1. **At the query.** The NewsAPI request itself is biased toward positive topics — the query ORs together terms like `achievement`, `innovation`, `breakthrough`, `charity` (see `POSITIVE_SEARCH_TERMS`), which cuts a lot of war/crime articles before they're even fetched.
2. **Sentiment scoring.** Each returned article's title + description is scored with the `sentiment` library; only scores above a threshold (`POS_THRESHOLD = 3`) pass.
3. **Word-boundary checks.** Regex checks (not substring matches, to avoid false positives like "assassin" inside "assassinate") reject articles containing negative-signal words, and require a positive-context word to be present. For country-specific searches, the country name also has to appear in the title or the first 300 characters of the description — otherwise a country only mentioned in passing would count.

If there's no API key configured, or the request fails, the app falls back to bundled mock articles so the UI still works end to end.

## Architecture

- **Frontend:** React 18 + Vite + TypeScript, Tailwind CSS + shadcn/ui components, TanStack Query for data fetching, React Router.
- **API proxy (`/api`):** two small Vercel serverless functions.
  - `api/news.ts` proxies requests to NewsAPI so the real API key (`NEWSAPI_KEY`) never ships to the client — the client only ever calls `/api/news`.
  - `api/geo.ts` reads the visitor's country from Vercel's built-in `x-vercel-ip-country` request header, so there's no external geo-IP API call or rate limit to manage.
- **Local dev:** you can either run against the deployed API shape via the proxy, or call NewsAPI directly using a client-side key — see `VITE_USE_SERVER_PROXY` in `newsService.ts`.

## Tech Stack

| Category | Tools |
|---|---|
| Frontend | React 18, Vite, TypeScript |
| UI | Tailwind CSS, shadcn/ui, Lucide icons |
| Data fetching | TanStack Query |
| Sentiment analysis | [`sentiment`](https://www.npmjs.com/package/sentiment) |
| API | [NewsAPI.org](https://newsapi.org/) via a Vercel serverless proxy |
| Testing | Vitest, Testing Library |

## Testing

12 test files across components, hooks, services, and the API handlers (`npm run test`). Covers the filtering logic in `newsService`, the API proxy handlers, and the UI components.

## Getting Started

```bash
git clone https://github.com/pkindalov/Good-News-Globe.git
cd Good-News-Globe
npm install
```

Create a `.env` file in the project root:

```bash
VITE_NEWSAPI_KEY=your_newsapi_key_here   # used for direct calls in local dev
NEWSAPI_KEY=your_newsapi_key_here        # used by the /api/news serverless proxy
```

Get a free key at https://newsapi.org. Without a key, the app runs on bundled mock data.

```bash
npm run dev        # start the dev server
npm run test        # run the test suite
npm run build       # production build
```

## Project Structure

```
src/
  components/     UI components (NewsCard, NewsFilters, CountrySelect, ...)
  services/       newsService.ts — fetching + the filtering pipeline above
  data/           word lists (positive/negative/signal), country map, mock articles
  interfaces/     shared TypeScript types
api/
  news.ts         NewsAPI proxy (keeps the API key server-side)
  geo.ts          Country detection via Vercel's geo header
```
