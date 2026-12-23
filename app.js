"use strict";
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- garage door: wait for the logo (at most 1.2 s), then lift ---------- */
const gate = $("#gate");
const openGate = () => {
  gate.classList.add("go");
  setTimeout(() => root.classList.add("open"), calm ? 0 : 800);
};
const logo = gate.querySelector("img");
Promise.race([logo.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1200))]).then(openGate);
gate.addEventListener("animationend", () => { gate.hidden = true; });
// The door must never stay shut, even where the browser does not run animations.
setTimeout(() => { gate.hidden = true; root.classList.add("open"); }, 4500);

/* ---------- hero: five services, one at a time ---------- */
const HOLD = 6000;
const slides = $$(".slide"), photos = $$(".hero-photos img"), nums = $$("#count button:not(.pause)");
const pause = $("#pause"), progress = $("#progress");
let cur = 0, auto = !calm, started = 0, heroSeen = true;

const loadPhoto = (i) => { const p = photos[i]; if (p.dataset.src) { p.src = p.dataset.src; delete p.dataset.src; } };
function show(i) {
  cur = i;
  loadPhoto(i);
  loadPhoto((i + 1) % photos.length);
  slides.forEach((s, k) => s.classList.toggle("on", k === i));
  photos.forEach((p, k) => p.classList.toggle("on", k === i));
  nums.forEach((n, k) => { n.classList.toggle("past", k < i); n.style.setProperty("--p", auto ? 0 : 1); n.classList.toggle("on", k === i); n.setAttribute("aria-pressed", String(k === i)); });
  started = performance.now();
  progress.style.transform = `scaleX(${(i + (auto ? 0 : 1)) / slides.length})`;
}
function setAuto(on) {
  auto = on;
  pause.classList.toggle("off", !on);
  pause.setAttribute("aria-label", on ? "Зупинити зміну послуг" : "Увімкнути зміну послуг");
  show(cur);
}
nums.forEach((n, i) => n.addEventListener("click", () => { cur = i; setAuto(false); }));
pause.addEventListener("click", () => setAuto(!auto));
new IntersectionObserver(([e]) => { heroSeen = e.isIntersecting; started = performance.now(); }).observe($("#hero"));
document.addEventListener("visibilitychange", () => { started = performance.now(); });
(function tick(now) {
  if (auto && heroSeen && !gate.hidden) started = now;
  if (auto && heroSeen) {
    const p = Math.max(0, now - started) / HOLD;
    if (p >= 1) show((cur + 1) % slides.length);
    else { progress.style.transform = `scaleX(${(cur + p) / slides.length})`; nums[cur].style.setProperty("--p", p); }
  }
  requestAnimationFrame(tick);
})(performance.now());
if (calm) setAuto(false);

// Phone: swipe the first screen left or right to change the service.
let touch = null;
const hero = $("#hero");
hero.addEventListener("touchstart", (e) => { touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
hero.addEventListener("touchend", (e) => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y;
  touch = null;
  if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
  cur = (cur + (dx < 0 ? 1 : -1) + slides.length) % slides.length;
  setAuto(false);
}, { passive: true });

/* ---------- services: one open panel ---------- */
const tiles = $$(".tile");
const panelOf = (t) => document.getElementById(t.getAttribute("aria-controls"));
const wide = matchMedia("(min-width: 1000px)");
function openTile(t) {
  tiles.forEach((x) => { const on = x === t; x.setAttribute("aria-expanded", String(on)); panelOf(x).hidden = !on; });
}
tiles.forEach((t) => t.addEventListener("click", () => {
  const isOpen = t.getAttribute("aria-expanded") === "true";
  if (isOpen && wide.matches) return;
  const before = t.getBoundingClientRect().top;
  openTile(isOpen ? null : t);
  // Closing a panel above must not move the tile that was just pressed.
  if (!wide.matches) scrollBy({ top: t.getBoundingClientRect().top - before, behavior: "instant" });
}));
const layoutTiles = () => { if (wide.matches) { if (!tiles.some((t) => t.getAttribute("aria-expanded") === "true")) openTile(tiles[0]); } else openTile(null); };
wide.addEventListener("change", layoutTiles);
layoutTiles();

/* ---------- video instruction, synced with the steps ---------- */
const phone = matchMedia("(max-width: 700px)"), strip = $("#steps");
let step = -1;
const video = $("#player"), play = $("#play"), steps = $$("#steps button");
const start = (at) => {
  play.hidden = true;
  video.controls = true;
  const seek = () => { video.currentTime = at; };
  if (at !== undefined) { if (video.readyState >= 1) seek(); else { video.addEventListener("loadedmetadata", seek, { once: true }); video.load(); } }
  video.play().catch(() => {});
};
play.addEventListener("click", () => { start(); video.focus(); });
steps.forEach((b) => b.addEventListener("click", () => {
  start(Number(b.dataset.at));
  if (!wide.matches) $("#video").scrollIntoView({ block: phone.matches ? "nearest" : "center", behavior: calm ? "auto" : "smooth" });
}));
video.addEventListener("timeupdate", () => {
  const t = video.currentTime + 0.05;
  const i = t >= 39.5 ? -1 : steps.reduce((m, b, k) => (t >= Number(b.dataset.at) ? k : m), -1);
  if (i === step) return;
  step = i;
  steps.forEach((b, k) => b.classList.toggle("on", k === i));
  // Phone: bring the current step card next to the video.
  if (phone.matches && i >= 0) strip.scrollTo({ left: steps[i].parentElement.offsetLeft - steps[0].parentElement.offsetLeft, behavior: calm ? "auto" : "smooth" });
});

/* ---------- phone: sticky button once the hero button is gone ---------- */
const dock = $("#dock"), seen = new Set();
const watch = new IntersectionObserver((es) => {
  es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
  dock.classList.toggle("on", seen.size === 0);
});
[$(".hero-cta"), $(".foot-cta")].forEach((el) => watch.observe(el));
