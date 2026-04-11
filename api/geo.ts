// api/geo.ts
// Server-side proxy for ipapi.co — avoids CORS and rate-limit issues in the browser.
// Forwards the real client IP so ipapi.co returns the correct country per visitor.

export default async function handler(req, res) {
  // Vercel sets x-forwarded-for to the real client IP(s)
  const forwarded = req.headers["x-forwarded-for"] as string | undefined;
  const clientIp = forwarded ? forwarded.split(",")[0].trim() : null;

  // When we pass the client IP in the URL, ipapi.co resolves that IP's location
  // instead of the Vercel datacenter's location.
  const url = clientIp
    ? `https://ipapi.co/${clientIp}/json/`
    : "https://ipapi.co/json/";

  try {
    const response = await fetch(url);

    if (!response.ok) {
      return res.status(response.status).json({ error: "Geo lookup failed" });
    }

    const data = await response.json();
    // Cache briefly on the edge to reduce upstream calls
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    return res.status(200).json(data);
  } catch (err: unknown) {
    console.error("api/geo error:", err);
    return res.status(500).json({ error: "Internal error" });
  }
}
