const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter"
];

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const latitude = Number(req.body?.latitude);
  const longitude = Number(req.body?.longitude);
  const radius = Number(req.body?.radius ?? 1000);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 || latitude > 90 ||
    longitude < -180 || longitude > 180
  ) {
    return res.status(400).json({ error: "座標が不正です。" });
  }

  if (!Number.isFinite(radius) || radius < 100 || radius > 5000) {
    return res.status(400).json({ error: "検索半径は100〜5000mで指定してください。" });
  }

  const query =
    `[out:json][timeout:20];` +
    `(` +
    `nwr(around:${radius},${latitude},${longitude})[amenity][name];` +
    `nwr(around:${radius},${latitude},${longitude})[shop][name];` +
    `nwr(around:${radius},${latitude},${longitude})[tourism][name];` +
    `nwr(around:${radius},${latitude},${longitude})[leisure][name];` +
    `);out center tags 100;`;

  let lastError = null;

  for (const endpoint of ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
        },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(25000)
      });

      const body = await response.text();

      if (!response.ok) {
        lastError = new Error(
          `Overpass HTTP ${response.status}: ${body.slice(0, 300)}`
        );
        console.warn(endpoint, lastError.message);
        continue;
      }

      let data;
      try {
        data = JSON.parse(body);
      } catch {
        lastError = new Error("OverpassからJSON以外の応答が返されました。");
        continue;
      }

      res.setHeader("Cache-Control", "public, s-maxage=30");
      return res.status(200).json(data);
    } catch (error) {
      lastError = error;
      console.warn(`Overpass request failed (${endpoint}):`, error);
    }
  }

  console.error("All Overpass endpoints failed:", lastError);
  return res.status(502).json({
    error: "Overpass APIに接続できません。",
    detail: lastError?.message || "原因不明"
  });
}
