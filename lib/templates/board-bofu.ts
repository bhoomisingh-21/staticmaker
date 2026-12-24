// BOFU formats from the "98 Static Ads" inspiration board: offers, urgency, risk reversal.
import type { Template } from "./types";
import { br, esc, fit, lines, logo, off, on, product, rupee, square, stars } from "./kit";
import { F, T, botPad, hand, status, topPad } from "./boardkit";

export const boardBofu: Template[] = [
  T({
    id: "buy-back", name: "\"We'll buy it back\"", stage: "bofu", group: "letter",
    why: "A buy-back promise removes the last reason not to try. Bold, simple, believable.",
    tip: "Only promise what your refund policy really offers.",
    fields: [F("headline", "Promise"), F("text", "Details", "long"), F("sign", "Signed")],
    en: { headline: "If you don't love it, we'll buy it back.", text: "Use {product} for 30 days.\nNot happy? Send us the bottle, even empty.\nFull refund. No forms, no questions.", sign: "— Founder, {brand}" },
    hl: { headline: "Pasand nahi aaya? Hum wapas khareed lenge.", text: "30 din {product} use karo.\nKhush nahi? Bottle bhejo, khaali bhi chalegi.\nPoora refund. Koi sawaal nahi.", sign: "— Founder, {brand}" },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.paper};padding:${topPad(w, h, 80)}px 80px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:center;gap:34px">
        <div class="fd" style="font-size:${fit(t.headline, 96, 30, 58)}px;color:${B.ink};line-height:.98">${esc(t.headline)}</div>
        <div style="font:500 ${square(w, h) ? 36 : 40}px/1.45 var(--f-inter,Inter),sans-serif;color:${B.ink};opacity:.85">${br(t.text)}</div>
        <div class="row" style="justify-content:space-between;align-items:flex-end"><span class="fh" style="font-size:56px;color:${B.primary}">${esc(t.sign)}</span>${product(d, { w: 230, h: 230, r: 20, bg: B.paper })}</div></div>`;
    },
  }),
  T({
    id: "not-cheap", name: "\"This is not cheap\"", stage: "bofu", group: "offer",
    why: "Admitting the price first, then breaking it down per day, turns 'expensive' into 'obvious'.",
    fields: [F("headline", "Headline"), F("rows", "Breakdown (thing | cost)", "list"), F("end", "Last line")],
    en: { headline: "{product} is not cheap.", rows: "One bottle | {price}\nLasts | 60 days\nPer day | less than a chai", end: "your skin, for less than a chai a day." },
    hl: { headline: "{product} sasta nahi hai.", rows: "Ek bottle | {price}\nChalti hai | 60 din\nRoz ka | ek chai se kam", end: "roz ek chai se kam mein, achhi skin." },
    render(d, w, h) {
      const t = d.t, B = d.brand, R = lines(t.rows).slice(0, 4).map((x) => x.split("|").map((y) => y.trim()));
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#111;color:#fff;padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:center;gap:30px">
        <div class="fd" style="font-size:${fit(t.headline, 100, 22, 60)}px">${esc(t.headline)}</div>
        <div style="border-top:3px solid #444">${R.map(([a, b]) => `<div class="row" style="justify-content:space-between;padding:24px 0;border-bottom:3px solid #444;font:600 40px var(--f-inter,Inter),sans-serif"><span style="opacity:.7">${esc(a)}</span><span>${esc(b || "")}</span></div>`).join("")}</div>
        <div class="row" style="gap:26px">${product(d, { w: 200, h: 200, r: 20 })}<span class="fd" style="font-size:52px;color:${B.second}">${esc(t.end)}</span></div></div>`;
    },
  }),
  T({
    id: "important-update", name: "Important update", stage: "bofu", group: "offer",
    why: "A warning-style notice gets read like news. Use it for real stock or price updates.",
    tip: "Keep it true: real stock levels, real deadlines.",
    fields: [F("label", "Label"), F("headline", "Headline"), F("text", "Details", "long")],
    en: { label: "⚠ IMPORTANT UPDATE", headline: "{product} is almost sold out again.", text: "We restocked on Monday. 80% is gone.\nNext batch: 6 weeks.\nOrders today ship tomorrow." },
    hl: { headline: "{product} phir se almost sold out.", text: "Monday ko restock kiya. 80% khatam.\nAgla batch: 6 hafte.\nAaj ka order kal ship hoga." },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#FFD60A;padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;gap:30px;justify-content:center">
        <div style="background:repeating-linear-gradient(-45deg,#111 0 30px,#FFD60A 30px 60px);height:40px;border-radius:6px"></div>
        <span style="align-self:flex-start;background:#111;color:#FFD60A;font:900 34px var(--f-archivo,Archivo),sans-serif;padding:14px 24px">${esc(t.label)}</span>
        <div class="fd" style="font-size:${fit(t.headline, 90, 30, 54)}px;color:#111">${esc(t.headline)}</div>
        <div style="font:600 38px/1.45 var(--f-inter,Inter),sans-serif;color:#111">${br(t.text)}</div>
        <div class="row" style="justify-content:space-between">${logo(d, 44, "#111")}${product(d, { w: 220, h: 220, r: 20 })}</div>
        <div style="background:repeating-linear-gradient(-45deg,#111 0 30px,#FFD60A 30px 60px);height:40px;border-radius:6px"></div></div>`;
    },
  }),
  T({
    id: "warehouse-sale", name: "Warehouse sale", stage: "bofu", group: "offer",
    why: "Stencil type on cardboard says 'we're clearing stock', and people rush for a real bargain.",
    fields: [F("headline", "Headline"), F("offer", "Offer"), F("dates", "Dates")],
    en: { headline: "WAREHOUSE SALE", offer: "{off}% OFF {product}", dates: "This weekend only · {site}" },
    hl: { offer: "{product} pe {off}% OFF", dates: "Sirf is weekend · {site}" },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#C69C6D linear-gradient(90deg,rgba(0,0,0,.05) 1px,transparent 1px);background-size:40px 40px;padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center">
        <div style="position:absolute;left:0;right:0;top:46%;height:70px;background:rgba(206,184,140,.8);transform:rotate(-2deg)"></div>
        <div class="fc" style="font-size:${fit(t.headline, 120, 14, 80)}px;font-weight:700;color:#2B1D14;letter-spacing:.06em;border:8px solid #2B1D14;padding:20px 30px">${esc(t.headline)}</div>
        <div style="position:relative">${product(d, { w: h <= w ? 330 : 460, h: h <= w ? 330 : 460, r: 10, bg: "#fff", shadow: true, style: "transform:rotate(-3deg);border:14px solid #fff" })}</div>
        <div class="fd" style="font-size:${fit(t.offer, 92, 20, 54)}px;color:#B3121B;background:#fff;padding:14px 30px;transform:rotate(-2deg)">${esc(t.offer)}</div>
        <div class="fc" style="font-size:38px;font-weight:700;color:#2B1D14">${esc(t.dates)}</div></div>`;
    },
  }),
  T({
    id: "spin-wheel", name: "Spin the wheel", stage: "bofu", group: "offer",
    why: "A prize wheel turns a discount into a game. People click to see what they 'win'.",
    tip: "Every slice must be a real prize you'll honour.",
    fields: [F("headline", "Headline"), F("slices", "Slices (one per line)", "list"), F("cta", "Button")],
    en: { headline: "Spin to win on {product}", slices: "10% OFF\nFREE GIFT\n15% OFF\nFREE SHIP\n20% OFF\nTRY AGAIN", cta: "Spin now →" },
    hl: { headline: "{product} pe spin karo, jeeto", cta: "Abhi spin karo →" },
    render(d, w, h) {
      const t = d.t, B = d.brand, S = lines(t.slices).slice(0, 8), n = Math.max(4, S.length);
      const cols = [B.primary, "#FFFFFF", B.second, "#FFFFFF"];
      const R = 300, seg = 360 / n;
      const wedges = S.map((x, i) => { const a0 = (i * seg - 90) * Math.PI / 180, a1 = ((i + 1) * seg - 90) * Math.PI / 180; const c = cols[i % cols.length];
        const mid = ((i + .5) * seg - 90) * Math.PI / 180;
        return `<path d="M0 0 L${R * Math.cos(a0)} ${R * Math.sin(a0)} A${R} ${R} 0 0 1 ${R * Math.cos(a1)} ${R * Math.sin(a1)} Z" fill="${c}" stroke="#111" stroke-width="4"/><text x="${R * .62 * Math.cos(mid)}" y="${R * .62 * Math.sin(mid)}" transform="rotate(${(i + .5) * seg} ${R * .62 * Math.cos(mid)} ${R * .62 * Math.sin(mid)})" text-anchor="middle" dominant-baseline="middle" font-family="Archivo, sans-serif" font-weight="900" font-size="30" fill="${on(c)}">${esc(x)}</text>`; }).join("");
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.ink};color:#fff;padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center">
        <div class="fd" style="font-size:${fit(t.headline, 74, 26, 46)}px">${esc(t.headline)}</div>
        <div style="position:relative"><svg width="660" height="680" viewBox="-330 -350 660 680" aria-hidden="true"><circle r="322" fill="#111"/>${wedges}<circle r="56" fill="#fff" stroke="#111" stroke-width="6"/><path d="M-26 -340 L26 -340 L0 -290 Z" fill="#FFD60A" stroke="#111" stroke-width="4"/></svg>
          <div style="position:absolute;left:50%;top:51%;transform:translate(-50%,-50%)">${product(d, { w: 90, h: 90, r: 45, bg: "#fff" })}</div></div>
        <span style="background:#FFD60A;color:#111;border-radius:999px;padding:24px 50px;font:900 40px var(--f-archivo,Archivo),sans-serif">${esc(t.cta)}</span></div>`;
    },
  }),
  T({
    id: "final-call", name: "Final call", stage: "bofu", group: "offer",
    why: "A big countdown-style 'final call' is the nudge for people who've been 'thinking about it'.",
    tip: "Only run it when the offer really ends.",
    fields: [F("label", "Top label"), F("headline", "Headline"), F("time", "Time left"), F("cta", "Button")],
    en: { label: "FINAL CALL", headline: "{off}% off {product} ends at midnight", time: "06 : 42 : 18", cta: "Get it before it's gone" },
    hl: { headline: "{product} pe {off}% off aaj raat khatam", cta: "Khatam hone se pehle lo" },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#0E0E10;color:#fff;padding:${topPad(w, h, 70)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center">
        <span style="font:900 40px var(--f-archivo,Archivo),sans-serif;letter-spacing:.2em;color:#FF3B30">● ${esc(t.label)}</span>
        <div class="fd" style="font-size:${fit(t.headline, 90, 30, 56)}px">${esc(t.headline)}</div>
        <div class="fc" style="font-size:110px;font-weight:700;letter-spacing:.04em;background:#1C1C1E;border-radius:24px;padding:20px 40px;color:#FF3B30">${esc(t.time)}</div>
        ${product(d, { w: 380, h: 380, r: 24, bg: "#fff" })}
        <span style="background:${B.primary};color:${on(B.primary)};border-radius:999px;padding:24px 50px;font:800 38px var(--f-inter,Inter),sans-serif">${esc(t.cta)}</span></div>`;
    },
  }),
  T({
    id: "ios-alert", name: "Phone alert pop-up", stage: "bofu", group: "native",
    why: "A system-style alert interrupts like a real notification. Great for last-chance offers.",
    fields: [F("title", "Alert title"), F("text", "Alert text", "long"), F("yes", "Button 1"), F("no", "Button 2")],
    en: { title: "Last chance", text: "Your {off}% off on {product} expires in 2 hours.", yes: "Shop now", no: "Remind me later" },
    hl: { title: "Last chance", text: "{product} pe tumhara {off}% off 2 ghante mein khatam.", yes: "Abhi lo", no: "Baad mein yaad dilao" },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#000">${product(d, { w: "100%", h: "100%", r: 0, fill: true, style: "position:absolute;inset:0;filter:blur(18px) brightness(.6);transform:scale(1.1)" })}
        <div style="position:absolute;left:40px;right:40px;top:${topPad(w, h, 30)}px">${status("#fff")}</div>
        <div style="position:absolute;left:12%;right:12%;top:50%;transform:translateY(-50%);background:rgba(242,242,247,.92);backdrop-filter:blur(20px);border-radius:44px;overflow:hidden;text-align:center">
          <div style="padding:44px 40px 36px"><div style="display:grid;place-items:center;margin-bottom:20px">${product(d, { w: 130, h: 130, r: 30 })}</div><b style="font:700 44px var(--f-inter,Inter),sans-serif">${esc(t.title)}</b><div style="font:400 34px/1.35 var(--f-inter,Inter),sans-serif;margin-top:14px">${esc(t.text)}</div></div>
          <div style="border-top:2px solid #C6C6C8;font:600 40px var(--f-inter,Inter),sans-serif;color:#0A84FF;padding:28px">${esc(t.yes)}</div>
          <div style="border-top:2px solid #C6C6C8;font:400 40px var(--f-inter,Inter),sans-serif;color:#0A84FF;padding:28px">${esc(t.no)}</div></div></div>`;
    },
  }),
  T({
    id: "more-expensive", name: "\"Yes, it's more expensive\"", stage: "bofu", group: "compare",
    why: "Owning the higher price and listing why makes the price a sign of quality.",
    fields: [F("headline", "Headline"), F("reasons", "Because… (one per line)", "list")],
    en: { headline: "Yes, {product} costs more. Here's why.", reasons: "5% ceramides, not 0.1%\nNo fillers or fragrance\nMade in small batches\nOne bottle lasts 2 months" },
    hl: { headline: "Haan, {product} mehenga hai. Kyunki:", reasons: "5% ceramides, 0.1% nahi\nKoi filler ya fragrance nahi\nChhote batches mein bana\nEk bottle 2 mahine chalti hai" },
    render(d, w, h) {
      const t = d.t, B = d.brand, R = lines(t.reasons).slice(0, 5);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#fff;padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;justify-content:center;gap:26px">
        <div class="fd" style="font-size:${fit(t.headline, 78, 34, 48)}px;color:${B.ink}">${esc(t.headline)}</div>
        ${R.map((x) => `<div class="row" style="gap:20px;font:600 38px var(--f-inter,Inter),sans-serif;color:${B.ink};padding:14px 0;border-bottom:2px solid #EEE"><span style="color:${B.primary};font-size:44px">✓</span>${esc(x)}</div>`).join("")}
        <div class="row" style="justify-content:space-between;align-items:center;margin-top:10px"><div class="col" style="gap:8px"><span class="fd" style="font-size:60px;color:${B.primary}">${esc(rupee(d.product.price))}</span>${stars(5, 32)}</div>${product(d, { w: 220, h: 220, r: 20 })}</div></div>`;
    },
  }),
  T({
    id: "packing-slip", name: "Packing slip", stage: "bofu", group: "native",
    why: "A real-looking packing slip with your offer as a line item. Feels like it's already on its way.",
    fields: [F("to", "Ship to"), F("items", "Line items (item | price)", "list"), F("note", "Handwritten note")],
    en: { to: "You ♡", items: "{product} | {price}\nFree sample | ₹0\nShipping | FREE", note: "your skin's going to thank you" },
    hl: { to: "Tum ♡", items: "{product} | {price}\nFree sample | ₹0\nShipping | FREE", note: "skin thank you bolegi" },
    render(d, w, h) {
      const t = d.t, R = lines(t.items).slice(0, 5).map((x) => x.split("|").map((y) => y.trim()));
      const pct = off(d.product.price, d.product.was);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#B98E5F;padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:grid;place-items:center">
        <div style="width:90%;background:#FFFEFA;padding:50px;transform:rotate(-1.5deg);box-shadow:0 30px 60px -30px rgba(0,0,0,.6);font-family:var(--f-courier,'Courier Prime'),monospace;color:#222">
          <div class="row" style="justify-content:space-between;border-bottom:3px solid #222;padding-bottom:20px">${logo(d, 46, "#222")}<b style="font-size:30px">PACKING SLIP</b></div>
          <div style="font-size:30px;margin:24px 0">SHIP TO: ${esc(t.to)}<br>ORDER #${(d.brand.name || "MS").slice(0, 2).toUpperCase()}-20491</div>
          ${R.map(([a, b]) => `<div class="row" style="justify-content:space-between;font-size:32px;padding:14px 0;border-bottom:1px dashed #999"><span>${esc(a)}</span><span>${esc(b || "")}</span></div>`).join("")}
          ${pct ? `<div style="font-size:30px;margin-top:16px;color:#B3121B">YOU SAVED ${pct}%</div>` : ""}
          <div class="row" style="justify-content:space-between;align-items:flex-end;margin-top:24px">${hand(t.note, 54, "#1B2A6B")}${product(d, { w: 170, h: 170, r: 10, bg: "#FFFEFA" })}</div></div></div>`;
    },
  }),
];
