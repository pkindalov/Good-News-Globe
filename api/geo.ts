// api/geo.ts
// Returns the visitor's country code using Vercel's built-in geo header.
// Vercel's CDN automatically sets x-vercel-ip-country on every inbound request,
// so no external API call is needed — zero rate-limit risk.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function handler(req: any, res: any) {
  // x-vercel-ip-country is an ISO 3166-1 alpha-2 code, e.g. "BG", "US"
  const countryCode = req.headers["x-vercel-ip-country"] as string | undefined;

  if (countryCode) {
    // Each visitor gets their own country — must not be shared/cached
    res.setHeader("Cache-Control", "private, no-store");
    return res.status(200).json({ country_code: countryCode });
  }

  // Header absent (e.g. local dev via vercel dev without geo simulation)
  return res.status(200).json({ country_code: null });
}
