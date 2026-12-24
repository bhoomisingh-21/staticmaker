// burrow homepage behaviour: the intro, reveals, colour bands that morph as you scroll,
// the pinned "link in, ads out" machine, the spice dial, count-up prices and the footer wordmark.
const MASALA: Record<string, string> = {
  safe: "Formats that already work in your category. Clean, clear, trusted.",
  spicy: "Ads that look like real posts: sticky notes, chats, comments. They stop thumbs because they don't look like ads.",
  full: "Rule-breaking ideas people screenshot and forward to the family group. For brands that like a little drama.",
};
const MASALA_BG: Record<string, string> = { safe: "#EAF8EE", spicy: "#FFE2C4", full: "#FFC9C2" };
const HOW_BG = ["#EAF6FF", "#EAF6FF", "#FFF3CC", "#FFE3F0"]; // by step: none yet, 1, 2, 3
const LINKS = ["fizzi.in/cherry-pop", "strd.in/canvas-sneaker", "glowe.in/barrier-serum", "scoopd.in/cherry-swirl"];

export function initHome(root: HTMLElement): () => void {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T | null;
  const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll(s)) as T[];
  const off: (() => void)[] = [];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bw = $(".bw")!;
  const timers: number[] = [];
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
  off.push(() => timers.forEach(clearTimeout));

  /* ── intro: once per visit (per browser tab) ── */
  const intro = $("#intro");
  let seen = false;
  try { seen = sessionStorage.getItem("burrow-intro") === "1"; } catch { /* private mode */ }
  const finishIntro = () => {
    if (!intro || intro.classList.contains("open")) return;
    intro.classList.add("open");
    start();
    later(() => { intro.remove(); document.documentElement.style.overflow = ""; }, 1100);
    try { sessionStorage.setItem("burrow-intro", "1"); } catch { /* ignore */ }
  };
  if (intro && !seen && !RM) {
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(() => requestAnimationFrame(() => intro.classList.add("go")));
    const count = $("#intro-count"), t0 = performance.now();
    const tickCount = (t: number) => { const k = Math.min(1, (t - t0) / 2300); if (count) count.textContent = String(Math.round(k * 100)).padStart(2, "0"); if (k < 1 && !intro.classList.contains("open")) requestAnimationFrame(tickCount); };
    requestAnimationFrame(tickCount);
    later(() => intro.classList.add("named"), 2400);
    later(finishIntro, 3900);
    intro.querySelector("button")?.addEventListener("click", finishIntro);
    off.push(() => { document.documentElement.style.overflow = ""; });
  } else {
    intro?.remove();
    requestAnimationFrame(() => start());
  }

  /* ── colour bands: the page takes the colour of the section in the middle of the screen ── */
  let band: HTMLElement | null = null;
  const paint = () => {
    if (!band) return;
    const bg = band.id === "how" ? HOW_BG[stage] : band.dataset.bg || "#fff";
    bw.style.setProperty("--page", bg);
    bw.style.setProperty("--page-ink", band.dataset.fg || "#17110D");
  };

  let started = false;
  function start() {
    if (started) return; started = true;
    bw.classList.add("live");

    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in"); io.unobserve(e.target);
      e.target.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
      if (e.target.id === "machine" && !desk()) mobileLoop();
    }), { rootMargin: "0px 0px -10% 0px" });
    $$(".r, .word, .hero h1").forEach((el) => io.observe(el));
    off.push(() => io.disconnect());

    const bands = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      band = e.target as HTMLElement; paint();
    }), { rootMargin: "-50% 0px -50% 0px" });
    $$("[data-bg]").forEach((b) => bands.observe(b));
    off.push(() => bands.disconnect());
    onScroll();
  }

  function countUp(el: HTMLElement) {
    const to = +(el.dataset.count || 0), t0 = performance.now();
    const step = (t: number) => { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString("en-IN"); if (k < 1) requestAnimationFrame(step); };
    if (RM) el.textContent = to.toLocaleString("en-IN"); else requestAnimationFrame(step);
  }

  /* ── "link in, ads out": desktop pins it and scrolling moves through the 3 steps; phones play it on a loop ── */
  const how = $("#how"), machine = $("#machine"), typed = $("#m-type");
  const steps = $$(".m-step"), dots = $$(".how-dots i");
  const desk = () => innerWidth > 980;
  let stage = 0, mi = 0, typing = 0, looping = false;
  function typeLink() {
    if (!typed) return;
    const link = LINKS[mi++ % LINKS.length];
    clearInterval(typing); typed.textContent = "";
    if (RM) { typed.textContent = link; return; }
    let i = 0;
    typing = window.setInterval(() => { typed.textContent = link.slice(0, ++i); if (i >= link.length) clearInterval(typing); }, 45);
  }
  off.push(() => clearInterval(typing));
  function setStage(n: number) {
    if (n === stage) return;
    const prev = stage; stage = n;
    machine?.classList.toggle("work", n >= 2);
    machine?.classList.toggle("done", n >= 3);
    steps.forEach((s, i) => s.classList.toggle("on", i < n));
    dots.forEach((d, i) => d.classList.toggle("on", i < n));
    if (n >= 1 && prev === 0) typeLink();
    if (n === 0 && typed) { clearInterval(typing); typed.textContent = ""; }
    if (band === how) paint();
  }
  function howScroll() {
    if (!how || !desk()) return;
    const r = how.getBoundingClientRect(), vh = innerHeight;
    if (r.top > vh * 0.45 || r.bottom < 0) { setStage(0); return; }
    const s = -r.top / Math.max(1, r.height - vh);
    setStage(s > 0.62 ? 3 : s > 0.3 ? 2 : 1);
  }
  function mobileLoop() {
    if (looping) return; looping = true;
    const run = () => { setStage(0); later(() => setStage(1), 300); later(() => setStage(2), 2400); later(() => setStage(3), 3800); later(run, 8000); };
    run();
  }

  /* ── nav + scroll ── */
  const nav = $("#nav");
  function onScroll() { nav?.classList.toggle("scrolled", scrollY > 8); if (started) howScroll(); }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  off.push(() => removeEventListener("scroll", onScroll));

  /* ── headline language ── */
  $$<HTMLButtonElement>(".toggle button").forEach((b) => b.addEventListener("click", () => {
    $$<HTMLButtonElement>(".toggle button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $$(".hl").forEach((h) => h.classList.toggle("on", h.dataset.l === b.dataset.l));
  }));

  /* ── "Make my ads" → /make ── */
  $<HTMLFormElement>("#start")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = ($<HTMLInputElement>("#site")?.value || "").trim();
    location.href = "/make" + (v ? "?site=" + encodeURIComponent(v) : "");
  });

  /* ── spice dial: flames, ads, words and the whole background follow the slider ── */
  const masala = $("#masala"), spice = $<HTMLInputElement>("#spice"), heat = $("#heat"), text = $("#masala-text"), badge = $("#m-badge");
  const onSpice = () => {
    const v = +(spice?.value || 0), m = v < 34 ? "safe" : v < 67 ? "spicy" : "full";
    heat?.style.setProperty("--heat", String(0.7 + (v / 100) * 0.9));
    spice?.style.setProperty("--v", v + "%");
    $$(".m-set").forEach((s) => s.classList.toggle("on", s.dataset.m === m));
    if (text) text.textContent = MASALA[m];
    if (badge) badge.textContent = m === "safe" ? "SAFE 🌿" : m === "spicy" ? "SPICY 🌶🌶" : "FULL MASALA 🔥";
    if (masala) { masala.dataset.m = m; masala.dataset.bg = MASALA_BG[m]; if (band === masala) paint(); }
  };
  spice?.addEventListener("input", onSpice); onSpice();

  /* ── footer wordmark: as big as fits ── */
  const word = $("#word");
  const fit = () => {
    if (!word) return;
    word.style.fontSize = "";
    const room = (word.parentElement?.clientWidth || 0) - 8, w = word.scrollWidth;
    if (w > room) word.style.fontSize = (parseFloat(getComputedStyle(word).fontSize) * room) / w + "px";
  };
  fit(); addEventListener("resize", fit); document.fonts?.ready.then(fit);
  off.push(() => removeEventListener("resize", fit));

  return () => off.forEach((f) => f());
}
