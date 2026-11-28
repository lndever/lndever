/* ============ CONFIGURAÇÃO (edite aqui) ============ */
const WHATSAPP = "5511946366347"; // DDI + DDD + número, só dígitos: (11) 94636-6347
const WA_MSG = "Olá! Vim pelo seu site e quero um orçamento.";
/* ==================================================== */

const waUrl = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
document.getElementById("wa-float").href = waUrl(WA_MSG);
document.getElementById("year").textContent = new Date().getFullYear();

/* Formulário -> WhatsApp */
document.getElementById("contact-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const msg = `Olá! Meu nome é ${f.get("nome")}.\nTipo de site: ${f.get("tipo")}\n${f.get("msg") || ""}`;
  window.open(waUrl(msg), "_blank", "noopener");
});

/* Nav com fundo ao rolar */
const nav = document.getElementById("nav");
addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 40), { passive: true });

/* Vídeo de fundo: se não existir, esconde sem quebrar */
const video = document.querySelector(".hero-video");
video?.addEventListener("error", () => (video.style.display = "none"), true);
video?.querySelector("source")?.addEventListener("error", () => (video.style.display = "none"));

/* Revelar ao rolar */
const io = new IntersectionObserver(
  (entries) => entries.forEach((en) => en.isIntersecting && (en.target.classList.add("in"), io.unobserve(en.target))),
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* Contadores do hero */
document.querySelectorAll("[data-count]").forEach((el) => {
  const target = +el.dataset.count;
  let n = 0;
  const step = Math.max(1, Math.round(target / 40));
  const t = setInterval(() => {
    n = Math.min(target, n + step);
    el.textContent = n;
    if (n >= target) clearInterval(t);
  }, 35);
});

/* Cards inclinando em 3D com o mouse */
document.querySelectorAll(".tilt").forEach((el) => {
  el.addEventListener("mousemove", (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
  });
  el.addEventListener("mouseleave", () => (el.style.transform = ""));
});

/* ============ FUNDO ANIMADO: REDE DE PARTÍCULAS ============ */
const canvas = document.getElementById("bg-rede");
const hero = document.getElementById("inicio");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canvas && canvas.getContext) {
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, pts = [];
  const mouse = { x: -999, y: -999 };

  const setup = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth;
    H = hero.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(110, (W * H) / 9000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = mouse.x - p.x, dy = mouse.y - p.y;
      if (Math.sqrt(dx * dx + dy * dy) < 160) {
        p.x += dx * 0.006;
        p.y += dy * 0.006;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(180,170,255,.9)";
      ctx.fill();
      for (let k = i + 1; k < pts.length; k++) {
        const q = pts[k];
        const ex = p.x - q.x, ey = p.y - q.y;
        const dd = ex * ex + ey * ey;
        if (dd < 18000) {
          ctx.strokeStyle = `rgba(124,92,255,${0.5 * (1 - dd / 18000)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    }
  };

  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  hero.addEventListener("pointerleave", () => (mouse.x = mouse.y = -999));

  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(hero);

  const loop = () => {
    requestAnimationFrame(loop);
    if (visible && !reduce) draw();
  };

  setup();
  draw();
  addEventListener("resize", setup);
  if (!reduce) loop();
}
