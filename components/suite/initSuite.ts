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

  /* ── the film ── */
  const fl = $("#fm"), views = $$(".fv"), chs = $$<HTMLButtonElement>("#fm-ch button"), cap = $("#fm-cap"), time = $("#fm-time"), fill = $("#fm-fill"), knob = $("#fm-knob"), count = $("#fm-count"), cursor = $("#fm-cursor"), play = $<HTMLButtonElement>("#fm-play");
  const N = views.length;
  if (!fl || !N) return () => off.forEach((f) => f());
  let cur = -1, playing = false, piv = 0;

  // the camera: zoom the screen so the part that matters fills the frame, then ring it
  const frame = (fig: HTMLElement) => {
    const w = +fig.dataset.w!, h = +fig.dataset.h!, [a, b, c, d] = fig.dataset.f!.split(",").map(Number);
    const W = fig.clientWidth, H = fig.clientHeight; if (!W || !H) return null;
    const bx = a * w, by = b * h, bw = (c - a) * w, bh = (d - b) * h;
    const fit = fig.classList.contains("tall") ? W / w : Math.min(W / w, H / h);
    // phones: zoom in closer so the words stay readable, even if the sides of the box get cut
    const ph = W < 520, s = Math.max(fit, Math.min(W / (bw * (ph ? 0.9 : 1.2)), H / (bh * (ph ? 1.1 : 1.3)), fit * (ph ? 3.4 : 1.9)));
    const iw = w * s, ih = h * s;
    let tx = W / 2 - (bx + bw / 2) * s, ty = H / 2 - (by + bh / 2) * s;
    tx = iw <= W ? (W - iw) / 2 : Math.min(0, Math.max(W - iw, tx));
    ty = ih <= H ? (fig.classList.contains("tall") ? 0 : (H - ih) / 2) : Math.min(0, Math.max(H - ih, ty));
    const im = fig.querySelector("img") as HTMLElement, ring = fig.querySelector(".sh-ring") as HTMLElement;
    im.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    const r = { x: bx * s + tx, y: by * s + ty, w: bw * s, h: bh * s };
    const L = Math.max(4, r.x - 6), T = Math.max(4, r.y - 6), R = Math.min(W - 4, r.x + r.w + 6), B = Math.min(H - 4, r.y + r.h + 6);
    ring.style.cssText = `left:${L}px;top:${T}px;width:${R - L}px;height:${B - T}px`;
    return r;
  };
  const point = (i: number) => {
    const v = views[i], fig = v?.querySelector<HTMLElement>(".sh"), box = $("#fm-views");
    if (!v || !fig || !box) return;
    const r = frame(fig); if (!r || !cursor) return;
    const fr = fig.getBoundingClientRect(), br = box.getBoundingClientRect();
    cursor.style.left = fr.left - br.left + Math.max(10, Math.min(fr.width - 30, r.x + r.w * 0.62)) + "px";
    cursor.style.top = fr.top - br.top + Math.max(10, Math.min(fr.height - 30, r.y + r.h * 0.55)) + "px";
    cursor.classList.remove("tap"); void cursor.offsetWidth; cursor.classList.add("tap");
  };
  const show = (i: number) => {
    i = Math.max(0, Math.min(N - 1, i)); if (i === cur) return;
    const back = i < cur; cur = i;
    views.forEach((v, k) => { v.classList.toggle("on", k === i); v.classList.toggle("past", k < i); v.setAttribute("aria-hidden", String(k !== i)); });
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
