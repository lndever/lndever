// POST /api/search  -> busca estabelecimentos no Google Places e filtra.
const { checkAuth, normalizePlace, markChains, applyFilters } = require("./_lib");

const URL_PLACES = "https://places.googleapis.com/v1/places:searchText";
const FIELDS = [
  "places.id", "places.displayName", "places.formattedAddress", "places.nationalPhoneNumber",
  "places.internationalPhoneNumber", "places.websiteUri", "places.rating", "places.userRatingCount",
  "places.googleMapsUri", "places.businessStatus", "places.primaryTypeDisplayName", "nextPageToken",
].join(",");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ erro: "Use POST." });
  }
  if (!checkAuth(req, res)) return;

  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return res.status(500).json({ erro: "A variável GOOGLE_PLACES_API_KEY não está configurada na Vercel." });

  const b = req.body || {};
  const segmento = String(b.segmento || "").trim().slice(0, 80);
  const local = String(b.local || "").trim().slice(0, 120);
  if (!segmento || !local) return res.status(400).json({ erro: "Informe o segmento e a cidade ou bairro." });
  const paginas = Math.min(3, Math.max(1, parseInt(b.paginas, 10) || 1));

  try {
    let token = null;
    const places = [];
    for (let i = 0; i < paginas; i++) {
      const body = { textQuery: segmento + " em " + local, languageCode: "pt-BR", regionCode: "BR", pageSize: 20 };
      if (token) body.pageToken = token;
      const r = await fetch(URL_PLACES, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELDS },
        body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const msg = (j.error && j.error.message) || "status " + r.status;
        return res.status(502).json({ erro: "Erro do Google Places: " + msg });
      }
      places.push(...(j.places || []));
      token = j.nextPageToken;
      if (!token) break;
    }
    const leads = places.map(normalizePlace).filter(Boolean);
    markChains(leads);
    const filtrados = applyFilters(leads, b.filtros).sort((x, y) => y.score - x.score);
    return res.status(200).json({ total: leads.length, leads: filtrados });
  } catch (e) {
    return res.status(500).json({ erro: "Falha ao buscar: " + e.message });
  }
};
