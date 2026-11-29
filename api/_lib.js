// Funções compartilhadas pelas rotas da API (arquivos com "_" não viram rota na Vercel).
const crypto = require("crypto");

const SOCIAL = [
  "instagram.com", "facebook.com", "fb.com", "fb.me", "linktr.ee", "wa.me", "whatsapp.com",
  "bio.link", "beacons.ai", "linkin.bio", "tiktok.com", "youtube.com", "youtu.be",
  "twitter.com", "x.com", "t.me", "ifood.com.br", "g.page", "business.site", "goo.gl",
];

function checkAuth(req, res) {
  const pw = process.env.APP_PASSWORD;
  if (!pw) {
    res.status(500).json({ erro: "A variável APP_PASSWORD não está configurada na Vercel." });
    return false;
  }
  const a = Buffer.from(String(req.headers["x-app-password"] || ""));
  const b = Buffer.from(pw);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(401).json({ erro: "Senha incorreta." });
    return false;
  }
  return true;
}

function hostOf(url) {
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : "https://" + url).hostname.toLowerCase().replace(/^www\./, "");
  } catch (e) {
    return "";
  }
}

// "nenhum" = sem site | "social" = só Instagram/link/marketplace | "site" = site próprio
function classifySite(uri) {
  if (!uri) return "nenhum";
  const h = hostOf(uri);
  if (SOCIAL.some((d) => h === d || h.endsWith("." + d))) return "social";
  return "site";
}

function isMobile(intl) {
  const d = String(intl || "").replace(/\D/g, "");
  return d.length === 13 && d.startsWith("55") && d.charAt(4) === "9";
}

function waDigits(intl) {
  return String(intl || "").replace(/\D/g, "");
}

function calcScore(l) {
  let s = l.siteTipo === "nenhum" ? 50 : l.siteTipo === "social" ? 35 : 0;
  s += Math.round((Math.min(l.avaliacoes || 0, 500) / 500) * 25);
  if (l.nota >= 4.5) s += 10;
  else if (l.nota >= 4) s += 5;
  if (l.celular) s += 15;
  return Math.min(100, s);
}

function normalizePlace(p) {
  if (!p || !p.id) return null;
  const intl = p.internationalPhoneNumber || "";
  const lead = {
    id: p.id,
    nome: (p.displayName && p.displayName.text) || "",
    segmento: (p.primaryTypeDisplayName && p.primaryTypeDisplayName.text) || "",
    endereco: p.formattedAddress || "",
    telefone: p.nationalPhoneNumber || "",
    whatsapp: isMobile(intl) ? waDigits(intl) : "",
    celular: isMobile(intl),
    nota: typeof p.rating === "number" ? p.rating : 0,
    avaliacoes: p.userRatingCount || 0,
    site: p.websiteUri || "",
    siteTipo: classifySite(p.websiteUri),
    maps: p.googleMapsUri || "",
    ativo: !p.businessStatus || p.businessStatus === "OPERATIONAL",
    rede: false,
  };
  lead.score = calcScore(lead);
  return lead;
}

function baseName(n) {
  return String(n || "")
    .split(/\s[-|–—]\s|\s\|\s/)[0]
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().trim();
}

// Nomes que se repetem 3 vezes ou mais nos resultados provavelmente são redes/franquias.
function markChains(leads) {
  const count = {};
  leads.forEach((l) => { const k = baseName(l.nome); count[k] = (count[k] || 0) + 1; });
  leads.forEach((l) => { l.rede = count[baseName(l.nome)] >= 3; });
}

function applyFilters(leads, f) {
  f = f || {};
  const site = f.site || "sem_ou_social"; // "sem" | "sem_ou_social" | "todos"
  const notaMin = Number(f.notaMin) || 0;
  const avalMin = Number(f.avalMin) || 0;
  const avalMax = Number(f.avalMax) || Infinity;
  return leads.filter((l) => {
    if (f.soAtivos !== false && !l.ativo) return false;
    if (site === "sem" && l.siteTipo !== "nenhum") return false;
    if (site === "sem_ou_social" && l.siteTipo === "site") return false;
    if (l.nota < notaMin) return false;
    if (l.avaliacoes < avalMin || l.avaliacoes > avalMax) return false;
    if (f.soCelular && !l.celular) return false;
    if (f.ocultarRedes && l.rede) return false;
    return true;
  });
}

function buildTemplate(lead, cfg) {
  cfg = cfg || {};
  const vendedor = cfg.vendedor || "Leandro, da Lndever Web";
  const oferta = cfg.oferta || "Eu crio landing pages com botão de WhatsApp a partir de R$ 249,90.";
  const exemplo = cfg.exemplo ? " Exemplo de um projeto meu: " + cfg.exemplo + "." : "";
  const aval = lead.avaliacoes >= 30 && lead.nota ? ", com nota " + String(lead.nota).replace(".", ",") + " e " + lead.avaliacoes + " avaliações" : "";
  const siteFrase = lead.siteTipo === "social"
    ? "mas só encontrei um perfil de rede social ou link, sem um site próprio"
    : "mas não achei um site de vocês";
  return "Oi, tudo bem? Aqui é o " + vendedor + ". Encontrei o(a) " + lead.nome + " no Google" + aval + ", " + siteFrase +
    ". Um site simples ajuda quem pesquisa na região a achar vocês, ver os serviços e chamar direto no WhatsApp. " +
    oferta + exemplo + " Posso te mostrar uma ideia?";
}

module.exports = { checkAuth, classifySite, isMobile, normalizePlace, markChains, applyFilters, buildTemplate, calcScore };
