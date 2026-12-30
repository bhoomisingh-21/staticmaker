import { track as trackEvent } from "@/lib/client/track";
// Behaviour for the three tool pages: the film (scroll, chapters, timeline, play, keys) plus the forms.

export function initSuite(root: HTMLElement): () => void {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T | null;
  const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll(s)) as T[];
  const off: (() => void)[] = [];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── forms ── */
  $$<HTMLFormElement>(".early").forEach((f) => f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = f.querySelector("input"), msg = f.querySelector(".early-msg"), btn = f.querySelector("button");
    const email = (input?.value || "").trim();
    if (!email) return;
    if (btn) btn.disabled = true;
    f.classList.remove("sent", "err");
    const r = await fetch("/api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, tool: f.dataset.tool }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (r?.ok) { f.classList.add("sent"); if (msg) msg.textContent = "You're on the list 🐇 We'll email you the day it opens."; trackEvent("early_access", { tool: f.dataset.tool || "" }); }
    else { f.classList.add("err"); if (msg) msg.textContent = (j as { error?: string }).error || "Couldn't save that. Email us at tryburrow@gmail.com and we'll add you."; }
    if (btn) btn.disabled = false;
  }));
  $<HTMLFormElement>("#start")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = ($<HTMLInputElement>("#site")?.value || "").trim();
    location.href = "/make" + (v ? "?site=" + encodeURIComponent(v) : "");
  });

  /* ── the film as a video: chapters, timeline and play button drive the demo video ── */
  const vid = $<HTMLVideoElement>("#fm-vid");
  if (vid) { off.push(videoFilm(root, vid, RM)); return () => off.forEach((f) => f()); }

  /* ── the film ── */
  const fl = $("#fm"), views = $$(".fv"), chs = $$<HTMLButtonElement>("#fm-ch button"), cap = $("#fm-cap"), time = $("#fm-time"), fill = $("#fm-fill"), knob = $("#fm-knob"), count = $("#fm-count"), cursor = $("#fm-cursor"), play = $<HTMLButtonElement>("#fm-play");
  const N = views.length;
  if (!fl || !N) return () => off.forEach((f) => f());
  let cur = -1, playing = false, piv = 0;

  // fit the whole screen inside the frame (never cropped), and mark the spot that matters with a pulse
  const frame = (fig: HTMLElement) => {
    const w = +fig.dataset.w!, h = +fig.dataset.h!, [a, b, c, d] = fig.dataset.f!.split(",").map(Number);
    const W = fig.clientWidth, H = fig.clientHeight; if (!W || !H) return null;
    const pad = W < 520 ? 10 : 20, s = Math.min((W - pad * 2) / w, (H - pad * 2) / h);
    const iw = w * s, ih = h * s, x0 = (W - iw) / 2, y0 = (H - ih) / 2;
    const im = fig.querySelector("img") as HTMLElement, hot = fig.querySelector(".sh-hot") as HTMLElement;
    im.style.cssText = `left:${x0}px;top:${y0}px;width:${iw}px;height:${ih}px`;
    const r = { x: x0 + ((a + c) / 2) * w * s, y: y0 + ((b + d) / 2) * h * s };
    if (hot) hot.style.cssText = `left:${r.x}px;top:${r.y}px`;
    return r;
  };
  const point = (i: number) => {
    const v = views[i], fig = v?.querySelector<HTMLElement>(".sh"), box = $("#fm-views");
    if (!v || !fig || !box) return;
    views.forEach((x) => x.querySelectorAll<HTMLElement>(".sh").forEach((f) => frame(f)));
    const r = frame(fig); if (!r || !cursor) return;
    const fr = fig.getBoundingClientRect(), br = box.getBoundingClientRect();
    cursor.style.left = fr.left - br.left + r.x - 4 + "px";
    cursor.style.top = fr.top - br.top + r.y - 2 + "px";
    cursor.classList.remove("tap"); void cursor.offsetWidth; cursor.classList.add("tap");
  };
  const show = (i: number) => {
    i = Math.max(0, Math.min(N - 1, i)); if (i === cur) return;
    const back = i < cur; cur = i;
    views.forEach((v, k) => { v.classList.toggle("on", k === i); v.classList.toggle("past", k < i); v.setAttribute("aria-hidden", String(k !== i));  v.style.setProperty("--o", String(k - i)); });
    // the strip rolls on like film through a projector
    const film = $(".fm-film"); film?.classList.remove("roll"); void film?.offsetWidth; film?.classList.add("roll");
    const fno = $("#fm-fno"); if (fno) fno.textContent = String(i + 1).padStart(2, "0");
    fl.classList.toggle("rev", back);
    chs.forEach((b, k) => b.setAttribute("aria-current", String(k === i)));
    const sc = chs[i]; if (cap && sc) cap.innerHTML = sc.querySelector(".fm-txt")!.innerHTML;
    const pct = N > 1 ? (i / (N - 1)) * 100 : 100;
    fill?.style.setProperty("width", pct + "%"); knob?.style.setProperty("left", pct + "%");
    knob?.classList.remove("hop"); void knob?.offsetWidth; knob?.classList.add("hop");
    time?.setAttribute("aria-valuenow", String(i + 1)); if (count) count.textContent = `${i + 1} / ${N}`;
    requestAnimationFrame(() => point(i));
  };

  // scrolling through the pinned section plays the scenes in order
  const stepPx = () => Math.max(1, (fl.offsetHeight - innerHeight) / N);
  const fromScroll = () => { const top = fl.getBoundingClientRect().top; show(Math.floor(Math.max(0, -top) / stepPx())); };
  const go = (i: number, smooth = true) => {
    i = Math.max(0, Math.min(N - 1, i));
    const y = fl.getBoundingClientRect().top + scrollY + i * stepPx() + 2;
    if (Math.abs(scrollY - y) > 2 && fl.offsetHeight > innerHeight + 10) scrollTo({ top: y, behavior: smooth && !RM ? "smooth" : "auto" });
    show(i);
  };
  addEventListener("scroll", fromScroll, { passive: true }); off.push(() => removeEventListener("scroll", fromScroll));
  const onResize = () => point(cur); addEventListener("resize", onResize); off.push(() => removeEventListener("resize", onResize));
  $$<HTMLImageElement>(".fv img").forEach((im) => im.addEventListener("load", () => { if (views[cur]?.contains(im)) point(cur); }));

  chs.forEach((b) => b.addEventListener("click", () => { stop(); go(+(b.dataset.i || 0)); }));
  $$<HTMLButtonElement>(".fm-nx").forEach((b) => b.addEventListener("click", () => { stop(); go(cur + +(b.dataset.d || 1)); }));
  // tapping the screen moves the film on
  $("#fm-views")?.addEventListener("click", () => { stop(); go(cur + 1 < N ? cur + 1 : 0); });

  // the timeline: drag the bunny to scrub
  if (time) {
    let down = false;
    const at = (x: number) => { const r = time.getBoundingClientRect(); go(Math.round(((x - r.left) / r.width) * (N - 1)), false); };
    time.addEventListener("pointerdown", (e) => { down = true; stop(); time.setPointerCapture(e.pointerId); time.classList.add("drag"); at(e.clientX); });
    time.addEventListener("pointermove", (e) => { if (down) at(e.clientX); });
    const up = () => { down = false; time.classList.remove("drag"); };
    time.addEventListener("pointerup", up); time.addEventListener("pointercancel", up);
    time.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); } });
  }
  const key = (e: KeyboardEvent) => { if ((e.target as HTMLElement)?.closest("input, textarea, [role=slider]")) return; const r = fl.getBoundingClientRect(); if (r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.5) return; if (e.key === "ArrowRight") { stop(); go(cur + 1); } if (e.key === "ArrowLeft") { stop(); go(cur - 1); } };
  addEventListener("keydown", key); off.push(() => removeEventListener("keydown", key));

  // play: one scene every few seconds, then stop at the end
  const stop = () => { playing = false; clearInterval(piv); if (play) { play.textContent = "▶"; play.setAttribute("aria-label", "Play"); } };
  const start = () => { playing = true; if (play) { play.textContent = "❚❚"; play.setAttribute("aria-label", "Pause"); } if (cur >= N - 1) go(0); piv = window.setInterval(() => { if (cur >= N - 1) stop(); else go(cur + 1); }, 3400); };
  play?.addEventListener("click", () => (playing ? stop() : start()));
  off.push(() => clearInterval(piv));

  show(0); fromScroll();
  return () => off.forEach((f) => f());
}

// The same film controls, driving one demo video: each chapter is a stretch of the video
function videoFilm(root: HTMLElement, vid: HTMLVideoElement, RM: boolean): () => void {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T | null;
  const chs = Array.from(root.querySelectorAll<HTMLButtonElement>("#fm-ch button"));
  const fl = $("#fm"), film = $(".fm-film"), cap = $("#fm-cap"), time = $("#fm-time"), fill = $("#fm-fill"), knob = $("#fm-knob"), count = $("#fm-count"), fno = $("#fm-fno"), play = $<HTMLButtonElement>("#fm-play");
  const AT = (vid.dataset.at || "0").split(",").map(Number), N = chs.length;
  const off: (() => void)[] = [];
  let cur = -1, held = false, raf = 0; // held: the visitor paused it, so scrolling back doesn't restart it
  const dur = () => (isFinite(vid.duration) && vid.duration > 0 ? vid.duration : AT[N - 1] + 3);
  const chapterAt = (t: number) => { let i = 0; for (let k = 0; k < N; k++) if (t >= AT[k] - 0.05) i = k; return i; };
  const mark = (i: number) => {
    if (i === cur) return; cur = i;
    film?.classList.remove("roll"); void film?.offsetWidth; film?.classList.add("roll");
    if (fno) fno.textContent = String(i + 1).padStart(2, "0");
    chs.forEach((b, k) => b.setAttribute("aria-current", String(k === i)));
    const sc = chs[i]; if (cap && sc) cap.innerHTML = sc.querySelector(".fm-txt")!.innerHTML;
    time?.setAttribute("aria-valuenow", String(i + 1)); if (count) count.textContent = `${i + 1} / ${N}`;
  };
  const tick = () => {
    const t = vid.currentTime, pct = Math.min(100, (t / dur()) * 100);
    fill?.style.setProperty("width", pct + "%"); knob?.style.setProperty("left", pct + "%");
    mark(chapterAt(t));
  };
  const loop = () => { tick(); raf = requestAnimationFrame(loop); };
  const btn = () => { if (!play) return; const on = !vid.paused; play.textContent = on ? "❚❚" : "▶"; play.setAttribute("aria-label", on ? "Pause" : "Play"); };
  const start = () => { vid.play().catch(() => {}); };
  const go = (i: number) => { i = (i + N) % N; vid.currentTime = AT[i]; mark(i); tick(); held = false; start(); };
  vid.addEventListener("play", () => { btn(); cancelAnimationFrame(raf); loop(); });
  vid.addEventListener("pause", () => { btn(); cancelAnimationFrame(raf); tick(); });
  vid.addEventListener("seeked", tick); vid.addEventListener("loadedmetadata", tick);
  off.push(() => cancelAnimationFrame(raf));

  chs.forEach((b) => b.addEventListener("click", () => go(+(b.dataset.i || 0))));
  root.querySelectorAll<HTMLButtonElement>(".fm-nx").forEach((b) => b.addEventListener("click", () => go(cur + +(b.dataset.d || 1))));
  const toggle = () => { if (vid.paused) { held = false; start(); } else { held = true; vid.pause(); } };
  play?.addEventListener("click", toggle);
  $("#fm-views")?.addEventListener("click", toggle);
  if (time) {
    let down = false, was = false;
    const at = (x: number) => { const r = time.getBoundingClientRect(); vid.currentTime = Math.max(0, Math.min(0.999, (x - r.left) / r.width)) * dur(); tick(); };
    time.addEventListener("pointerdown", (e) => { down = true; was = !vid.paused; vid.pause(); time.setPointerCapture(e.pointerId); time.classList.add("drag"); at(e.clientX); });
    time.addEventListener("pointermove", (e) => { if (down) at(e.clientX); });
    const up = () => { if (!down) return; down = false; time.classList.remove("drag"); if (was) start(); };
    time.addEventListener("pointerup", up); time.addEventListener("pointercancel", up);
    time.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); } });
  }
  const key = (e: KeyboardEvent) => { if ((e.target as HTMLElement)?.closest("input, textarea, [role=slider]") || !fl) return; const r = fl.getBoundingClientRect(); if (r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.5) return; if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); if (e.key === " " && document.activeElement === document.body) { e.preventDefault(); toggle(); } };
  addEventListener("keydown", key); off.push(() => removeEventListener("keydown", key));
  // plays by itself while on screen (not for people who turn motion off), pauses when scrolled away
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(([e]) => { if (e.intersectionRatio >= 0.35) { if (!RM && !held) start(); } else vid.pause(); }, { threshold: [0, 0.35, 0.6] });
    io.observe(vid); off.push(() => io.disconnect());
  } else if (!RM) start();
  mark(0); tick(); btn();
  return () => { vid.pause(); off.forEach((f) => f()); };
}
