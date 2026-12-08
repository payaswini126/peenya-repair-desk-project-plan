/* Shared helpers: smooth scroll, frosted nav, reveals, count-ups, pill toggles, tooltips */
const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const inr = (v) => "Rs " + Math.round(v).toLocaleString("en-IN");
const lakh = (v) => "Rs " + (v / 1e5).toFixed(1) + " L";
async function getJSON(name) {
  const r = await fetch("data/" + name, { cache: "no-cache" });
  if (!r.ok) throw new Error(name + " " + r.status);
  return r.json();
}
function vt(fn) {
  if (!document.startViewTransition || RM) return fn();
  const t = document.startViewTransition(fn);
  // a new transition can skip the previous one; that is expected, so swallow the AbortError
  [t.ready, t.finished, t.updateCallbackDone].forEach((p) => p && p.catch(() => {}));
}

let lenis = null;
window.addEventListener("DOMContentLoaded", () => {
  if (!RM && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const id = a.getAttribute("href"); if (id.length < 2) return;
      const t = document.querySelector(id); if (!t) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: -70 });
    }));
  }
  const nav = $("#nav");
  const onScroll = () => nav && nav.classList.toggle("shrink", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  observeReveals();
});

const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    $$("[data-count]", e.target).concat(e.target.matches("[data-count]") ? [e.target] : []).forEach(countUp);
    $$("[data-w]", e.target).forEach((el) => (el.style.width = el.dataset.w));
    io.unobserve(e.target);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }) : null;

/* clip-path:inset(0 100% 0 0) gives a zero-area box, so wipes are triggered by a neighbour instead */
const wipeIO = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (!e.isIntersecting) return; e.target._wipe.classList.add("in"); wipeIO.unobserve(e.target); });
}, { threshold: 0, rootMargin: "0px 0px -8% 0px" }) : null;
function observeReveals(root = document) {
  $$(".wipe", root).forEach((el) => {
    if (el.dataset.obs) return; el.dataset.obs = 1;
    const host = el.previousElementSibling || el.parentElement; host._wipe = el;
    if (wipeIO) wipeIO.observe(host); else el.classList.add("in");
  });
  $$(".reveal, .shot, .card, .doodle", root).forEach((el) => {
    if (el.dataset.obs) return; el.dataset.obs = 1;
    if (io) io.observe(el); else el.classList.add("in");
  });
}

function countUp(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
  const pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
  const fmt = (v) => pre + v.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
  if (RM) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), d = 1400;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(dec ? +(to * e).toFixed(dec) : Math.round(to * e));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* segmented pill toggle with sliding indicator */
function pillToggle(group, onChange, attr = "aria-pressed") {
  const btns = $$("button", group), ind = $(".ind", group);
  const place = () => {
    const a = btns.find((b) => b.getAttribute(attr) === "true") || btns[0];
    ind.style.width = a.offsetWidth + "px";
    ind.style.transform = `translateX(${a.offsetLeft - 5}px)`;
  };
  btns.forEach((b) => b.addEventListener("click", () => {
    if (b.getAttribute(attr) === "true") return;
    btns.forEach((x) => x.setAttribute(attr, x === b ? "true" : "false"));
    place(); onChange(b.dataset.v);
  }));
  window.addEventListener("resize", place);
  if (document.fonts) document.fonts.ready.then(place);
  place();
}

/* tooltip */
function tipOn(html, ev) {
  const t = $("#tip"); if (!t) return;
  t.innerHTML = html; t.classList.add("on"); t.removeAttribute("aria-hidden");
  const x = Math.min(window.innerWidth - t.offsetWidth - 12, ev.clientX + 14);
  const y = Math.min(window.innerHeight - t.offsetHeight - 12, ev.clientY + 14);
  t.style.left = x + "px"; t.style.top = y + "px";
}
function tipOff() { const t = $("#tip"); if (t) { t.classList.remove("on"); t.setAttribute("aria-hidden", "true"); } }

const RISK_CLASS = (s) => (s >= 15 ? "h-crit" : s >= 10 ? "h-high" : s >= 5 ? "h-med" : "h-low");
const PHASE_COL = {};
