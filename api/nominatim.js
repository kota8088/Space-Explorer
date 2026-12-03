export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const query = String(req.query.q || "").trim();

  if (!query || query.length > 200) {
    return res.status(400).json({ error: "検索語が空、または長すぎます。" });
  }

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "geojson");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "7");

  const contact = process.env.NOMINATIM_CONTACT;
  const userAgent = contact
    ? `space-map/1.0 (${contact})`
    : "space-map/1.0";

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/geo+json, application/json",
        "User-Agent": userAgent
      },
      signal: AbortSignal.timeout(12000)
    });

    const body = await response.text();

    if (!response.ok) {
      console.error("Nominatim error:", response.status, body);
      return res.status(response.status).json({
        error: `Nominatim returned HTTP ${response.status}`,
        detail: body.slice(0, 500)
      });
    }

    res.setHeader("Cache-Control", "public, s-maxage=60");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.status(200).send(body);
  } catch (error) {
    console.error("Nominatim request failed:", error);
    return res.status(502).json({
      error: "Nominatimに接続できません。",
      detail: error.message
    });
  }
}
