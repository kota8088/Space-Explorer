export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.cesium_ion_token;

  res.setHeader("Cache-Control", "no-store");

  if (typeof token !== "string" || !token.trim()) {
    return res.status(500).json({
      error: "cesium_ion_token is not configured"
    });
  }

  return res.status(200).json({
    token: token.trim()
  });
}
