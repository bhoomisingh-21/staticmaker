import { track as trackEvent } from "@/lib/client/track";
import { BOARD, SPY_ADS } from "./spy";
import { PRODUCTS } from "./make";
import { ROWS, TAGS, verdict, type Tag } from "./analyze";
// Behaviour for the three tool pages. Everything is a demo with made-up brands: nothing here calls Meta.

const imgTag = (id: string, alt = "") => `<img src="/images/home/${id}.jpg" alt="${alt}" width="480" height="600" draggable="false">`;

// Drag an element with the pointer. onMove gets the pointer position; onDrop decides whether it stays.
function drag(el: HTMLElement, o: { onStart?: () => void; onMove?: (x: number, y: number) => void; onDrop?: (x: number, y: number) => boolean | void; free?: boolean }) {
  let sx = 0, sy = 0, on = false;
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    on = true; sx = e.clientX; sy = e.clientY; el.setPointerCapture(e.pointerId); el.classList.add("dragging"); o.onStart?.(); e.preventDefault();
  };
  const move = (e: PointerEvent) => {
    if (!on) return;
    if (o.free !== false) el.style.translate = `${e.clientX - sx}px ${e.clientY - sy}px`;
    o.onMove?.(e.clientX, e.clientY);
  };
  const up = (e: PointerEvent) => {
    if (!on) return;
    on = false; el.classList.remove("dragging");
    const keep = o.onDrop?.(e.clientX, e.clientY);
    if (!keep && o.free !== false) { el.classList.add("back"); el.style.translate = ""; setTimeout(() => el.classList.remove("back"), 350); }
  };
  el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
}
const inside = (el: Element | null, x: number, y: number, pad = 0) => { if (!el) return false; const r = el.getBoundingClientRect(); return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad; };

export function initSuite(root: HTMLElement): () => void {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T | null;
  const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll(s)) as T[];
  const off: (() => void)[] = [];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const page = $(".tp")?.getAttribute("data-page");

  /* ── shared: header, reveals, forms ── */
  const nav = $("#nav");
  const onScroll = () => nav?.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll(); off.push(() => removeEventListener("scroll", onScroll));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
  $$(".rv").forEach((el) => io.observe(el)); off.push(() => io.disconnect());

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

  if (page === "spy") spy(); else if (page === "make") make(); else if (page === "analyze") analyze();

  /* ── SPY ── */
  function spy() {
    // the x-ray lens: each ad shows Burrow's read inside the circle
    const xl = $("#xl"), lens = $("#xl-lens"), cards = $$(".xl-card"), hint = $("#xl-hint");
    if (xl && lens) {
      let x = 0, y = 0, grabbed = false;
      const place = (px: number, py: number) => {
        const r = xl.getBoundingClientRect();
        x = Math.max(0, Math.min(r.width, px)); y = Math.max(0, Math.min(r.height, py));
        lens.style.left = x + "px"; lens.style.top = y + "px";
        let over = -1;
        cards.forEach((c, i) => {
          const cr = c.getBoundingClientRect();
          const lx = r.left + x - cr.left, ly = r.top + y - cr.top;
          c.style.setProperty("--lx", lx + "px"); c.style.setProperty("--ly", ly + "px");
          if (lx > 0 && ly > 0 && lx < cr.width && ly < cr.height) over = i;
        });
        if (over >= 0) lens.setAttribute("aria-valuetext", `Over ad ${over + 1}: ${SPY_ADS[over][2]} days live`);
      };
      const start = () => { const c = cards[0]?.getBoundingClientRect(), r = xl.getBoundingClientRect(); if (c) place(c.left - r.left + c.width / 2, c.top - r.top + c.height * 0.55); };
      start();
      // until someone grabs it, the lens wanders over the ads by itself
      let t0 = performance.now(), raf = 0;
      const wander = (t: number) => {
        if (grabbed) return;
        const r = xl.getBoundingClientRect(), k = (t - t0) / 1000;
        place(r.width * (0.5 + 0.38 * Math.sin(k * 0.55)), r.height * (0.58 + 0.2 * Math.sin(k * 1.1 + 1)));
        raf = requestAnimationFrame(wander);
      };
      const io2 = new IntersectionObserver(([e]) => { if (e.isIntersecting && !grabbed && !RM) { cancelAnimationFrame(raf); t0 = performance.now(); raf = requestAnimationFrame(wander); } else cancelAnimationFrame(raf); });
      io2.observe(xl); off.push(() => { io2.disconnect(); cancelAnimationFrame(raf); });
      const grab = () => { grabbed = true; cancelAnimationFrame(raf); xl.classList.add("held"); hint?.classList.add("gone"); };
      const r0 = { x: 0, y: 0 };
      // press anywhere on the board and drag: the lens jumps to the pointer and follows it
      off.push(drag(xl, { free: false, onStart: () => { grab(); r0.x = x; r0.y = y; }, onMove: (px, py) => { const r = xl.getBoundingClientRect(); place(px - r.left, py - r.top); } }));
      const jump = (e: PointerEvent) => { if (e.target === lens || lens.contains(e.target as Node)) return; const r = xl.getBoundingClientRect(); place(e.clientX - r.left, e.clientY - r.top); };
      xl.addEventListener("pointerdown", jump); off.push(() => xl.removeEventListener("pointerdown", jump));
      lens.addEventListener("keydown", (e) => { const d = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[e.key]; if (d) { e.preventDefault(); grab(); place(x + d[0], y + d[1]); } });
      const onResize = () => place(x, y); addEventListener("resize", onResize); off.push(() => removeEventListener("resize", onResize));
    }

    // search: brand or product
    const sr = $("#sr");
    if (sr) {
      const q = $("#sr-q"), pick = (m: string) => {
        $$("#sr .sr-tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.m === m)));
        $("#sr-brand")!.dataset.on = m === "brand" ? "1" : "0"; $("#sr-product")!.dataset.on = m === "product" ? "1" : "0";
        sr.classList.remove("done"); $$(".sr-site").forEach((b) => b.classList.remove("on"));
        typeIn(m === "brand" ? "fizzi" : "cherry soda");
      };
      let tt = 0;
      const typeIn = (s: string) => { clearInterval(tt); if (!q) return; let i = 0; q.textContent = ""; sr.classList.remove("shown"); tt = window.setInterval(() => { q.textContent = s.slice(0, ++i); if (i >= s.length) { clearInterval(tt); setTimeout(() => sr.classList.add("shown"), 250); } }, RM ? 0 : 70); };
      off.push(() => clearInterval(tt));
      $$("#sr .sr-tabs button").forEach((b) => b.addEventListener("click", () => pick(b.dataset.m || "brand")));
      $("#sr-go")?.addEventListener("click", () => sr.classList.add("shown"));
      $$(".sr-site").forEach((b) => b.addEventListener("click", () => { if (b.classList.contains("no")) { b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 450); return; } $$(".sr-site").forEach((x) => x.classList.toggle("on", x === b || (b.dataset.i === "0" && x.dataset.i === "1"))); sr.classList.add("done"); }));
      const dig = $("#sr-dig"), boxes = $$<HTMLInputElement>("#sr-product input");
      const count = () => { const n = boxes.filter((b) => b.checked).length; if (dig) { dig.textContent = n ? `Dig into ${n} brand${n > 1 ? "s" : ""} →` : "Tick a brand"; dig.toggleAttribute("disabled", !n); } };
      boxes.forEach((b) => b.addEventListener("change", count));
      dig?.addEventListener("click", () => { dig.textContent = "✓ Reading their ads side by side"; });
      const io3 = new IntersectionObserver(([e]) => { if (e.isIntersecting) { typeIn("fizzi"); io3.disconnect(); } }, { threshold: 0.4 });
      io3.observe(sr); off.push(() => io3.disconnect());
    }

    // sort the pile into Winner / Fresh test / Quiet (FLIP: measure, move, animate from the old spot)
    const pile = $("#so-pile"), so = $("#so"), go = $<HTMLButtonElement>("#so-go");
    if (pile && so && go) {
      const tiles = $$("#so-pile .so-t");
      let sorted = false;
      const flip = (to: (t: HTMLElement) => HTMLElement) => {
        const first = tiles.map((t) => t.getBoundingClientRect());
        tiles.forEach((t) => to(t).appendChild(t));
        tiles.forEach((t, i) => {
          const last = t.getBoundingClientRect();
          t.animate([{ transform: `translate(${first[i].left - last.left}px, ${first[i].top - last.top}px)` }, { transform: "none" }], { duration: RM ? 0 : 650, delay: RM ? 0 : i * 60, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
        });
      };
      go.addEventListener("click", () => {
        sorted = !sorted;
        so.classList.toggle("sorted", sorted);
        flip((t) => (sorted ? root.querySelector(`.so-col[data-g="${t.dataset.g}"] .so-drop`)! : pile) as HTMLElement);
        go.innerHTML = sorted ? "Mix them up again" : `Sort fizzi's ads <span aria-hidden="true">→</span>`;
      });
    }

    // the brand board's tabs
    $$("#bd .bd-tabs button").forEach((b) => b.addEventListener("click", () => {
      $$("#bd .bd-tabs button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      const body = $("#bd-body"); if (!body) return;
      body.classList.remove("swap"); void body.offsetWidth; body.innerHTML = BOARD[b.dataset.k || "offers"]; body.classList.add("swap");
    }));

    // drag the winner into the Burrow
    const card = $("#mk-card"), hole = $("#mk-hole"), mk = $("#mk");
    if (card && hole && mk) {
      const swallow = () => { mk.classList.add("eaten"); card.style.translate = ""; };
      off.push(drag(card, { onMove: (x, y) => hole.classList.toggle("near", inside(hole, x, y, 30)), onDrop: (x, y) => { hole.classList.remove("near"); if (inside(hole, x, y, 30)) { swallow(); return true; } } }));
      card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); swallow(); } });
      $("#mk-again")?.addEventListener("click", () => mk.classList.remove("eaten"));
    }
  }

  /* ── MAKE ── */
  function make() {
    const lays = $("#kt-lays"), ad = $("#kt-ad"), frame = $("#kt-frame");
    let prod = PRODUCTS[0], funnel = "all";
    const setAd = (id: string, name: string) => {
      if (!ad || !frame) return;
      ad.classList.remove("pop"); void ad.offsetWidth;
      ad.innerHTML = imgTag(id, `A ${name} ad for ${prod.name}`); ad.style.setProperty("--bg", `url(/images/home/${id}.jpg)`);
      ad.classList.add("pop");
      $$(".kt-lay").forEach((l) => l.classList.toggle("on", l.dataset.id === id));
    };
    const shelf = () => {
      if (!lays) return;
      lays.innerHTML = prod.lays.filter((l) => funnel === "all" || l[2] === funnel).map(([id, name, f]) => `<button type="button" class="kt-lay" data-id="${id}" data-n="${name}">${imgTag(id)}<span><b>${name}</b><small>${f.toUpperCase()}</small></span></button>`).join("");
      $$<HTMLElement>(".kt-lay").forEach((l) => {
        off.push(drag(l, { onMove: (x, y) => frame?.classList.toggle("near", inside(frame, x, y, 20)), onDrop: (x, y) => { frame?.classList.remove("near"); if (inside(frame, x, y, 20)) { setAd(l.dataset.id!, l.dataset.n!); } } }));
        // a tap works too, for phones and keyboards
        l.addEventListener("click", () => setAd(l.dataset.id!, l.dataset.n!));
      });
    };
    $$("#kt .kt-prod button").forEach((b) => b.addEventListener("click", () => {
      $$("#kt .kt-prod button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      prod = PRODUCTS.find((p) => p.k === b.dataset.k) || PRODUCTS[0];
      shelf(); setAd(prod.lays[0][0], prod.lays[0][1]);
    }));
    $$("#kt .kt-funnel button").forEach((b) => b.addEventListener("click", () => { $$("#kt .kt-funnel button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); funnel = b.dataset.f || "all"; shelf(); }));
    $$("#kt .kt-sizes button").forEach((b) => b.addEventListener("click", () => { $$("#kt .kt-sizes button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); if (frame) frame.dataset.size = b.dataset.s || "45"; }));
    shelf(); setAd(prod.lays[0][0], prod.lays[0][1]); ad?.classList.remove("pop");

    // the link reader
    const rd = $("#rd");
    $("#rd-go")?.addEventListener("click", (e) => { rd?.classList.remove("read"); void rd?.offsetWidth; rd?.classList.add("read"); (e.currentTarget as HTMLElement).textContent = "Read again"; });
    $$("#rd .rd-a button").forEach((b, i) => b.addEventListener("click", () => { const p = $("#rd .rd-q p"); if (p) p.innerHTML = i === 0 ? "Done. Every ad will say <b>₹540 for a 6-pack</b>." : "Type the price you want, like <b>₹499 this week</b>, and every ad uses it."; }));
    const io3 = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTimeout(() => rd?.classList.add("read"), 700); io3.disconnect(); } }, { threshold: 0.5 });
    if (rd) io3.observe(rd); off.push(() => io3.disconnect());

    // swipe the hooks
    const stack = $("#sw-stack"), cards = $$("#sw .sw-c"), n = $("#sw-n");
    let top = 0, kept = 0;
    const fling = (d: number) => {
      const c = cards[top]; if (!c) return;
      c.style.translate = ""; c.style.rotate = ""; c.classList.add(d > 0 ? "yes" : "no", "gone");
      if (d > 0) kept++; top++; if (n) n.textContent = String(kept);
      stack?.classList.toggle("end", top >= cards.length);
    };
    cards.forEach((c) => {
      let sx = 0;
      off.push(drag(c, {
        onStart: () => { const r = c.getBoundingClientRect(); sx = r.left + r.width / 2; },
        onMove: (x) => { const dx = x - sx; c.style.rotate = dx / 18 + "deg"; c.classList.toggle("lean-yes", dx > 40); c.classList.toggle("lean-no", dx < -40); },
        onDrop: (x) => { const dx = x - sx; c.classList.remove("lean-yes", "lean-no"); c.style.rotate = ""; if (Math.abs(dx) > 90) { fling(dx); return true; } },
      }));
    });
    $$("#sw .sw-btns button").forEach((b) => b.addEventListener("click", () => fling(+(b.dataset.d || 1))));
    $("#sw-again")?.addEventListener("click", () => { top = 0; kept = 0; if (n) n.textContent = "0"; cards.forEach((c) => c.classList.remove("yes", "no", "gone")); stack?.classList.remove("end"); });
  }

  /* ── ANALYZE ── */
  function analyze() {
    // on narrow screens the drawn Ads Manager is shrunk to fit, like a screenshot, so the Burrow column stays in view
    const FIT = 980;
    const fit = () => $$<HTMLElement>(".ba-shot").forEach((sh) => { const box = sh.parentElement?.closest("#ba, #wk-shot") as HTMLElement | null; if (!box) return; const w = box.clientWidth; sh.style.width = w < FIT ? FIT + "px" : ""; (sh.style as CSSStyleDeclaration & { zoom: string }).zoom = w < FIT ? String(w / FIT) : ""; });
    fit(); addEventListener("resize", fit); off.push(() => removeEventListener("resize", fit));
    // before / after
    const ba = $("#ba"), h = $("#ba-h");
    if (ba && h) {
      let moved = false;
      const set = (pct: number) => { pct = Math.max(2, Math.min(98, pct)); ba.style.setProperty("--x", pct + "%"); h.setAttribute("aria-valuenow", String(Math.round(pct))); };
      const at = (x: number) => { const r = ba.getBoundingClientRect(); set(((x - r.left) / r.width) * 100); };
      const grab = () => { moved = true; ba.classList.add("held"); };
      // press anywhere on the picture and drag: the handle follows
      off.push(drag(ba, { free: false, onStart: grab, onMove: (x) => at(x) }));
      const press = (e: PointerEvent) => at(e.clientX);
      ba.addEventListener("pointerdown", press); off.push(() => ba.removeEventListener("pointerdown", press));
      h.addEventListener("keydown", (e) => { const cur = parseFloat(ba.style.getPropertyValue("--x")) || 50; if (e.key === "ArrowLeft") { grab(); set(cur - 5); } if (e.key === "ArrowRight") { grab(); set(cur + 5); } });
      // a little nudge so people see it moves
      if (!RM) { const io4 = new IntersectionObserver(([e]) => { if (!e.isIntersecting || moved) return; io4.disconnect(); const t0 = performance.now(); const k = (t: number) => { if (moved) return; const p = Math.min(1, (t - t0) / 1800); set(50 + Math.sin(p * Math.PI * 2) * 22); if (p < 1) requestAnimationFrame(k); }; setTimeout(() => requestAnimationFrame(k), 600); }, { threshold: 0.5 }); io4.observe(ba); off.push(() => io4.disconnect()); }
    }

    // the walkthrough: pick a step and the screenshot points at that part
    const shot = $("#wk-shot");
    // the numbered pins sit on the top-left corner of the part each step is about
    const pins = () => { if (!shot) return; const r = shot.getBoundingClientRect(); $$<HTMLElement>("#wk-shot .wk-pin").forEach((p) => { const t = shot.querySelector(`[data-pin="${p.dataset.k}"]`); if (!t) return; const tr = t.getBoundingClientRect(); p.style.left = tr.left - r.left + 4 + "px"; p.style.top = tr.top - r.top + 4 + "px"; }); };
    pins(); addEventListener("resize", pins); off.push(() => removeEventListener("resize", pins));
    const pickStep = (k: string) => { if (shot) shot.dataset.k = k; $$("#wk .wk-list button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === k))); };
    $$("#wk .wk-list button").forEach((b) => b.addEventListener("click", () => { pickStep(b.dataset.k || "1"); stopAuto(); }));
    $$("#wk .wk-pin").forEach((p) => p.addEventListener("click", () => { pickStep(p.dataset.k || "1"); stopAuto(); }));
    let wi = 1, wiv = 0;
    const stopAuto = () => clearInterval(wiv);
    const wk = $("#wk");
    if (wk && !RM) { const io5 = new IntersectionObserver(([e]) => { stopAuto(); if (e.isIntersecting) wiv = window.setInterval(() => { wi = (wi % 4) + 1; pickStep(String(wi)); }, 3200); }, { threshold: 0.4 }); io5.observe(wk); off.push(() => { io5.disconnect(); stopAuto(); }); }

    // live target: rows re-tag as the target moves, and the reason follows the picked ad
    const rows = $("#lv-rows"), why = $("#lv-why"), range = $<HTMLInputElement>("#lv-r"), tOut = $("#lv-t"), lv = $("#lv");
    let mode = "mine", pickI = 1, last: Tag[] = [];
    const USUAL = 2.2;
    const reason = (i: number, t: number) => {
      const r = ROWS[i], v = verdict(r, t), [, name, spend, roas, ctr, d, f] = r;
      const vs = `ROAS ${roas.toFixed(1)}× vs ${mode === "usual" ? "your usual" : "your"} ${t.toFixed(1)}×.`;
      const txt: Record<Tag, [string, string]> = {
        break: [`${vs} It's making ${(roas / t).toFixed(1)} times what you need, on real spend.`, "Raise its budget 20% today and watch it for 3 days."],
        win: [`${vs} CTR is steady at ${ctr}%.`, "Leave it alone. It's doing its job."],
        watch: [`${vs} But CTR fell ${Math.abs(d)}% in the last 3 days and people have seen it ${f} times.`, "Keep it on. Make a fresh version this week so one is ready."],
        too: [`Only ₹${spend.toLocaleString("en-IN")} spent so far. That's not enough to judge.`, "Give it a few more days before you decide."],
        re: [`${vs} Close, but not there.${d < 0 ? ` CTR is down ${Math.abs(d)}%.` : ""}`, "Keep the idea and test a new first line. Burrow can remake it in Make."],
        kill: [`${vs} ₹${spend.toLocaleString("en-IN")} spent and it's far from your number.`, "Pause it and move the budget to your winners."],
      };
      return `<div class="am-dr-h">${`<img src="/burrow-mark.svg" alt="" width="18" height="18">`}<b>Burrow</b><span>${name}</span></div><p class="am-dr-v"><em class="tag ${v}">${TAGS[v][0]} ${TAGS[v][1]}</em></p><p class="am-dr-k">Why</p><p class="am-dr-p">${txt[v][0]}</p><p class="am-dr-k">Do this</p><p class="am-dr-p">${txt[v][1]}</p>${v === "re" ? `<a class="btn sm" href="/make">Remake it in Make →</a>` : ""}`;
    };
    const draw = () => {
      if (!rows || !why) return;
      const t = mode === "usual" ? USUAL : +(range?.value || 2.5);
      if (tOut) tOut.textContent = t.toFixed(1);
      lv?.classList.toggle("usual", mode === "usual");
      const now = ROWS.map((r) => verdict(r, t));
      rows.innerHTML = ROWS.map((r, i) => `<button type="button" class="lv-r${i === pickI ? " on" : ""}" data-i="${i}">${imgTag(r[0])}<span><b>${r[1]}</b><small>₹${r[2].toLocaleString("en-IN")} · ROAS ${r[3].toFixed(1)}× · CTR ${r[4]}%</small></span><em class="tag ${now[i]}${last.length && last[i] !== now[i] ? " flip" : ""}">${TAGS[now[i]][0]} ${TAGS[now[i]][1]}</em></button>`).join("");
      last = now;
      why.innerHTML = reason(pickI, t);
      $$<HTMLButtonElement>("#lv-rows .lv-r").forEach((b) => b.addEventListener("click", () => { pickI = +(b.dataset.i || 0); draw(); }));
    };
    range?.addEventListener("input", draw);
    $$("#lv .lv-mode button").forEach((b) => b.addEventListener("click", () => { mode = b.dataset.m || "mine"; $$("#lv .lv-mode button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(); }));
    draw();
  }

  return () => off.forEach((f) => f());
}
