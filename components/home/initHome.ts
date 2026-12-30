import { track as trackEvent } from "@/lib/client/track";
// Burrow homepage behaviour: the intro, reveals, colour bands that morph as you scroll,
// the pinned "link in, ads out" machine, the spice dial, count-up prices and the footer wordmark.
const MASALA: Record<string, string> = {
  safe: "Clear facts: what is in the bar, what it costs, and why it beats the usual. Clean, calm, trusted.",
  spicy: "The same bar as a real-looking post: a notes app, a chat with mum. It stops thumbs because it doesn't look like an ad.",
  full: "The same bar as breaking news or a breakup letter: cheeky ideas people screenshot and forward to the family group.",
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
      if (e.target.id === "spy-ui") runSpy();
      if (e.target.id === "test-ui") runTest();
    }), { rootMargin: "0px 0px -10% 0px" });
    $$(".r, .word, .hero h1, #spy-ui, #test-ui").forEach((el) => io.observe(el));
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

  /* ── the race: scrolling through the section moves the runners; the hare crosses the line first ── */
  const race = $("#race"), track = $("#track");
  function raceScroll() {
    if (!race || !track) return;
    const r = track.getBoundingClientRect(), vh = innerHeight;
    const p = RM ? 1 : Math.max(0, Math.min(1, (vh * 0.95 - r.top) / (vh * 0.75)));
    race.style.setProperty("--p", p.toFixed(3));
    race.classList.toggle("won", p > 0.58);
  }

  /* ── Spy: day counters tick up, winners get their badge, "Make my version" pops ── */
  let spyRan = false;
  function runSpy() {
    if (spyRan) return; spyRan = true;
    const ui = $("#spy-ui"); if (!ui) return;
    ui.classList.add("spy-in");
    const ems = Array.from(ui.querySelectorAll<HTMLElement>("[data-days]")), t0 = performance.now();
    const step = (t: number) => {
      const k = RM ? 1 : Math.min(1, (t - t0) / 1800), e = 1 - Math.pow(1 - k, 3);
      ems.forEach((m) => (m.textContent = String(Math.round(+(m.dataset.days || 0) * e))));
      if (k < 1) requestAnimationFrame(step); else ui.classList.add("spy-done");
    };
    later(() => requestAnimationFrame(step), 500);
  }

  /* ── Analysis: scores fill, verdicts stamp in, then the target changes and the verdicts follow ── */
  let testRan = false;
  const TARGETS = [2.5, 3.5, 2];
  const TIPS: Record<string, [string, string, string]> = { // verdict, why, do this (for the receipt ad, shown in the side panel)
    "2.5": ["Kill it, keep the idea", "ROAS 1.3× vs your 2.5×. CTR fell 38% in 5 days: the hook is tired.", "Pause it and move ₹12,750 to stat hero. Burrow can remake it with a fresh first line."],
    "3.5": ["Kill: it can't reach 3.5×", "ROAS 1.3× and falling, even with a strong offer. Stat hero earns 3× more per rupee.", "Pause it today and shift its budget to stat hero."],
    "2": ["Kill, then remake", "ROAS 1.3× vs 2×: the click is cheap, but the first line doesn't sell.", "Make 3 price-led versions in Make and test them against stat hero."],
  };
  function runTest() {
    if (testRan) return; testRan = true;
    const ui = $("#test-ui"); if (!ui) return;
    ui.classList.add("test-in");
    const rows = Array.from(ui.querySelectorAll<HTMLElement>(".tr")), tEl = $("#am-t"), tip = $("#am-tip"), axV = $("#ax-v"), axW = $("#ax-why");
    let ti = 0;
    const judge = (first: boolean) => {
      const t = TARGETS[ti % TARGETS.length];
      if (tEl) { tEl.textContent = String(t); tEl.parentElement?.classList.remove("bump"); void tEl.offsetWidth; if (!first) tEl.parentElement?.classList.add("bump"); }
      const say = TIPS[String(t)];
      if (say) { if (axV) axV.textContent = say[0]; if (axW) axW.textContent = say[1]; if (tip) tip.textContent = say[2]; }
      rows.forEach((row, i) => {
        const roas = +(row.dataset.roas || 0), ratio = roas / t;
        const v = ratio >= 1.2 ? "s" : ratio >= 0.8 ? "f" : "k";
        const score = Math.max(8, Math.min(98, Math.round(ratio * 62)));
        row.style.setProperty("--s", String(score));
        row.style.setProperty("--sc", v === "s" ? "#0E8A4B" : v === "f" ? "#E0A100" : "#F2344B");
        const n = row.querySelector(".tr-score i"); if (n) n.textContent = String(score);
        const st = row.querySelector<HTMLElement>(".vstamp");
        if (st) later(() => { st.className = "vstamp " + v; st.textContent = v === "s" ? "SCALE" : v === "f" ? "FIX" : "KILL"; void st.offsetWidth; st.classList.add("go"); }, (first ? 700 : 250) + i * 220);
      });
    };
    judge(true);
    if (!RM) { const iv = window.setInterval(() => { ti++; judge(false); }, 5200); off.push(() => clearInterval(iv)); }
  }

  /* ── early access for the Chrome extensions (Spy + Analysis) ── */
  $$<HTMLFormElement>(".early").forEach((f) => f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = f.querySelector("input"), msg = f.querySelector(".early-msg"), btn = f.querySelector("button");
    const email = (input?.value || "").trim();
    if (!email) return;
    if (btn) btn.disabled = true;
    f.classList.remove("sent", "err");
    const r = await fetch("/api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, tool: f.dataset.tool }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok) {
      f.classList.add("sent"); if (msg) msg.textContent = "You're on the list 🐇 We'll email you the day it opens.";
      trackEvent("early_access", { tool: f.dataset.tool || "" });
    } else { f.classList.add("err"); if (msg) msg.textContent = (j as { error?: string }).error || "Couldn't save that. Email us at tryburrow@gmail.com and we'll add you."; }
    if (btn) btn.disabled = false;
  }));

  /* ── hero: Spy → Make → Analysis, one at a time; the phone shows that tool's real screen ── */
  const hv = $("#hv");
  if (hv) {
    let k = 0, iv = 0;
    let seen = 0; // the steps fill in one by one and then stay
    const go = (n: number) => { k = n % 3; seen = Math.max(seen, k); hv.dataset.s = String(k); hv.dataset.seen = String(seen); $$(".hv-dots button").forEach((b, i) => b.setAttribute("aria-selected", String(i === k))); if (k === 1) likes(); };
    // the Instagram post: likes keep rolling in while it's on screen
    const likeEl = $("#ig-n");
    const likes = () => {
      if (!likeEl) return;
      const t0 = performance.now(), from = 2341, to = 2486;
      const step = (t: number) => { const e = Math.min(1, (t - t0 - 600) / 2800); likeEl.textContent = Math.round(from + (to - from) * Math.max(0, e)).toLocaleString("en-IN"); if (e < 1 && hv.dataset.s === "1") requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    const run = () => { window.clearInterval(iv); if (!RM) iv = window.setInterval(() => go(k + 1), 4600); };
    go(0); run();
    $$<HTMLButtonElement>(".hv-dots button").forEach((b) => b.addEventListener("click", () => { go(+(b.dataset.k || 0)); run(); }));
    off.push(() => window.clearInterval(iv));
  }

  /* ── nav + scroll ── */
  const nav = $("#nav");
  function onScroll() { nav?.classList.toggle("scrolled", scrollY > 8); if (started) { howScroll(); raceScroll(); } }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  off.push(() => removeEventListener("scroll", onScroll));

  /* ── headline language ── */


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
