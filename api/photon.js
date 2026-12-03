export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const query = String(req.query.q || "").trim();

  if (!query || query.length > 200) {
    return res.status(400).json({ error: "検索語が空、または長すぎます。" });
  }

  const url = new URL("https://photon.komoot.io/api/");
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "7");

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000)
    });

    const body = await response.text();

    if (!response.ok) {
      console.error("Photon error:", response.status, body);
      return res.status(response.status).json({
        error: `Photon API returned HTTP ${response.status}`,
        detail: body.slice(0, 500)
      });
    }

    res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.status(200).send(body);
  } catch (error) {
    console.error("Photon request failed:", error);
    return res.status(502).json({
      error: "Photon APIに接続できません。",
      detail: error.message
    });
  }
}
