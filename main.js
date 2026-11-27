import * as THREE from "three";

/* ============ CONFIGURAÇÃO (edite aqui) ============ */
const WHATSAPP = "5500000000000"; // DDI + DDD + número, só dígitos. Ex.: 5511999999999
const WA_MSG = "Olá! Vim pelo seu site e quero um orçamento.";
/* ==================================================== */

const waUrl = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
document.getElementById("wa-link").href = waUrl(WA_MSG);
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

/* ============ CENA 3D DO HERO ============ */
const canvas = document.getElementById("three-bg");
const hero = document.getElementById("inicio");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

try {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.z = 7;

  // Objeto principal: cristal em wireframe + núcleo
  const group = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(2, 1);
  const wire = new THREE.LineSegments(
    new THREE.WireframeGeometry(geo),
    new THREE.LineBasicMaterial({ color: 0x7c5cff, transparent: true, opacity: 0.85 })
  );
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.2, 0),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: 0.6 })
  );
  group.add(wire, core);
  group.position.x = innerWidth > 860 ? 2.6 : 0;
  scene.add(group);

  // Anéis
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xff4d8d, wireframe: true, transparent: true, opacity: 0.35 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.02, 8, 120), ringMat);
  ring.rotation.x = Math.PI / 2.4;
  group.add(ring);

  // Partículas
  const N = 900;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) pos[i] = (Math.random() - 0.5) * 22;
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.035, color: 0xffffff, transparent: true, opacity: 0.7 }));
  scene.add(points);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = hero;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    group.position.x = w > 860 ? 2.6 : 0;
    group.scale.setScalar(w > 860 ? 1 : 0.75);
  };
  resize();
  addEventListener("resize", resize);

  let mx = 0, my = 0;
  addEventListener("pointermove", (e) => {
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
  });

  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(hero);

  const clock = new THREE.Clock();
  const loop = () => {
    requestAnimationFrame(loop);
    if (!visible) return;
    const t = clock.getElapsedTime();
    if (!reduce) {
      group.rotation.y = t * 0.25 + mx * 0.4;
      group.rotation.x = t * 0.15 + my * 0.3;
      core.rotation.y = -t * 0.5;
      ring.rotation.z = t * 0.2;
      group.position.y = Math.sin(t) * 0.2;
      points.rotation.y = t * 0.02;
    }
    camera.position.x += (mx * 0.4 - camera.position.x) * 0.03;
    camera.position.y += (-my * 0.3 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };
  loop();
} catch (err) {
  console.warn("WebGL indisponível, hero segue sem 3D.", err);
}
