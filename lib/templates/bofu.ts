// BOFU: give the reason to buy now. Wrap the offer in a story, not a plain discount tile.
import type { Template } from "./types";
import { arrow, avatar, br, esc, fit, fitLine, isLight, lines, logo, mix, off, on, pad, pair, photo, pill, product, root, rupee, search, square, tall } from "./kit";
import { cleanLayout } from "./director";

// Photo hero helpers
const FONTS: Record<string, string> = {
  archivo: "var(--f-archivo,Archivo),sans-serif", serif: "var(--f-serif,'Instrument Serif'),serif", marker: "var(--f-marker,'Permanent Marker'),cursive",
  baloo: "var(--f-baloo,'Baloo 2'),sans-serif", courier: "var(--f-courier,'Courier Prime'),monospace", inter: "var(--f-inter,Inter),sans-serif",
};
// dark shade behind the words, on the side where the words sit
const shade = (pos: string, strong: boolean, T: boolean) => {
  const a = strong ? 0.8 : 0.62, m = strong ? 0.42 : 0.28, e = strong ? 0.6 : 0.35;
  if (pos === "split") return `linear-gradient(90deg,rgba(0,0,0,${a}) 0%,rgba(0,0,0,${m}) 38%,rgba(0,0,0,0) 60%),linear-gradient(0deg,rgba(0,0,0,${e * 0.7}),rgba(0,0,0,0) 30%)`;
  if (pos === "bottom") return `linear-gradient(0deg,rgba(0,0,0,${a + 0.08}) 0%,rgba(0,0,0,${m + 0.1}) ${T ? 40 : 46}%,rgba(0,0,0,0) ${T ? 58 : 66}%),linear-gradient(180deg,rgba(0,0,0,${e * 0.8}),rgba(0,0,0,0) 18%)`;
  return `linear-gradient(180deg,rgba(0,0,0,${a}) 0%,rgba(0,0,0,${m}) ${T ? 34 : 40}%,rgba(0,0,0,0) ${T ? 50 : 58}%,rgba(0,0,0,0) 70%,rgba(0,0,0,${e}) 100%)`;
};

const price = (d: { product: { price?: number | null } }) => rupee(d.product.price) || "₹499";

const overstock: Template = {
  id: "overstock-news", name: "“We overstocked” front page", stage: "bofu", group: "letter", inspired: [100, 119],
  why: "A newspaper-style “we made too many” story gives a believable reason for the discount. Reasons sell offers.",
  tip: "Only say you overstocked if it's true. Otherwise try “Birthday sale” or “Last batch of the year”.",
  fields: [
    { key: "masthead", label: "Newspaper name (your brand)" },
    { key: "headline", label: "Headline" },
    { key: "dek", label: "Sub-headline" },
    { key: "body", label: "Story", kind: "long" },
    { key: "offer", label: "Offer box" },
  ],
  sample: {
    en: { masthead: "The {brand} Times", headline: "WE OVERSTOCKED.", dek: "Warehouse full. Team panicking. You win.", body: "We made far too many {product} bottles for the summer. Instead of storing them, we're passing the savings on. Once these are gone, prices go back up.", offer: "{off}% OFF · TILL SUNDAY" },
    hl: { masthead: "The {brand} Times", headline: "STOCK ZYAADA HO GAYA.", dek: "Godown full. Team pareshaan. Fayda aapka.", body: "Humne summer ke liye {product} zaroorat se zyaada bana liye. Rakhne ki jagah nahi, toh discount aapko. Stock khatam, offer khatam.", offer: "{off}% OFF · SUNDAY TAK" },
  },
  render(d, w, h) {
    const P = pad(w, h), t = d.t, sq = square(w, h);
    const ph = sq ? 300 : tall(w, h) ? 560 : 420;
    return root(d, w, h, `background:#F3EFE4;color:#151515;padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;gap:${sq ? 16 : 22}px`, `
      <div class="fs" style="text-align:center;font-size:${fit(t.masthead, 92, 18, 60)}px;font-weight:700;letter-spacing:-.01em;border-bottom:3px solid #151515;padding-bottom:8px">${esc(t.masthead)}</div>
      <div class="row fi" style="justify-content:space-between;font-size:22px;font-weight:600;letter-spacing:.08em;border-bottom:1px solid #151515;padding-bottom:10px"><span>SPECIAL EDITION</span><span>${esc(d.brand.site || "")}</span><span>PRICE: ${price(d)}</span></div>
      <div class="fd" style="font-size:${fitLine(t.headline, w - P.x * 2, sq ? 130 : 150, 0.66)}px;line-height:.9;text-align:center;margin-top:8px;white-space:nowrap">${esc(t.headline)}</div>
      <div class="fs" style="font-size:${sq ? 40 : 48}px;text-align:center;font-style:italic">${esc(t.dek)}</div>
      <div class="row" style="gap:30px;align-items:flex-start;border-top:1px solid #151515;padding-top:20px;flex:1;min-height:0">
        <div class="fs" style="flex:1;font-size:${sq ? 28 : 33}px;line-height:1.35;column-count:1">${esc(t.body)}</div>
        <div style="flex:1">${product(d, { w: "100%", h: ph, r: 0, fill: true, style: "filter:grayscale(.15)" })}</div>
      </div>
      <div class="fd" style="border:6px solid #151515;text-align:center;padding:18px;font-size:${fit(t.offer, 64, 22, 40)}px;background:#fff">${esc(t.offer)}</div>`);
  },
};

const apology: Template = {
  id: "apology-letter", name: "“We messed up” letter", stage: "bofu", group: "letter", inspired: [106, 110, 117],
  why: "A short, human letter from the brand gets read like a message from a person. The offer feels like a gift.",
  fields: [
    { key: "greeting", label: "Greeting" },
    { key: "body", label: "Letter", kind: "long" },
    { key: "signoff", label: "Sign-off" },
    { key: "code", label: "Code on the stamp" },
    { key: "offer", label: "Stamp text" },
  ],
  sample: {
    en: { greeting: "Dear you,", body: "We messed up. We priced {product} too high for too long, and a lot of you told us so.\n\nSo for the next 48 hours, it's {off}% off. No catch. Just sorry.", signoff: "With love (and guilt), Team {brand}", code: "SORRY{off}", offer: "{off}% OFF" },
    hl: { greeting: "Dear aap,", body: "Galti ho gayi. {product} ka price itne time tak zyaada rakha, aur aap logon ne bataya bhi.\n\nIsliye agle 48 ghante, {off}% off. Koi catch nahi. Bas sorry.", signoff: "Pyaar (aur thodi sharam) ke saath, Team {brand}", code: "SORRY{off}", offer: "{off}% OFF" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    return root(d, w, h, `background:${B.primary};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;justify-content:center`, `
      <div class="col" style="background:#FFFDF7;border-radius:6px;padding:${sq ? 50 : 70}px ${sq ? 60 : 70}px ${sq ? 190 : 220}px;transform:rotate(-1deg);box-shadow:0 30px 60px -28px rgba(0,0,0,.5);gap:${sq ? 20 : 28}px;position:relative">
        <div class="row" style="justify-content:space-between">${logo(d, 46)}<span class="fi" style="font-size:24px;color:#777">${esc(B.site || "")}</span></div>
        <div class="fh" style="font-size:${sq ? 64 : 76}px;color:#1d2a5c">${esc(t.greeting)}</div>
        <div style="font-size:${fit(t.body, sq ? 36 : 40, 200, 28)}px;line-height:1.5;color:#222">${br(t.body)}</div>
        <div class="fh" style="font-size:${sq ? 50 : 58}px;color:#1d2a5c">${esc(t.signoff)}</div>
        <div class="col" style="position:absolute;right:${sq ? 40 : 50}px;bottom:${sq ? -50 : -40}px;width:${sq ? 230 : 270}px;height:${sq ? 230 : 270}px;border-radius:50%;border:8px double #D62828;color:#D62828;align-items:center;justify-content:center;transform:rotate(-14deg);background:rgba(255,253,247,.85)">
          <span class="fd" style="font-size:${sq ? 54 : 64}px">${esc(t.offer)}</span><span class="fc" style="font-size:24px;font-weight:700;letter-spacing:.1em">CODE: ${esc(t.code)}</span></div>
      </div>`);
  },
};

const lockScreen: Template = {
  id: "lock-screen", name: "Lock-screen notifications", stage: "bofu", group: "native", inspired: [124],
  why: "Notifications are designed to be read instantly. Stacking a few makes the offer feel urgent and real.",
  usesPhoto: true,
  fields: [
    { key: "time", label: "Clock" },
    { key: "date", label: "Date line" },
    { key: "notifs", label: "Notifications", kind: "list", hint: "Title | message" },
  ],
  sample: {
    en: { time: "9:41", date: "Friday, 24 October", notifs: "{brand} | Psst. {product} is {off}% off for the next 24 hours.\n{brand} | 2,341 people have it in their cart right now 👀\n{brand} | Cash on delivery + free shipping. Tap to grab yours." },
    hl: { time: "9:41", date: "Shukravaar, 24 October", notifs: "{brand} | Psst. {product} pe {off}% off, sirf 24 ghante.\n{brand} | Abhi 2,341 log isse cart mein daal chuke hain 👀\n{brand} | Cash on delivery + free shipping. Tap karo, le lo." },
  },
  render(d, w, h) {
    const B = d.brand, t = d.t, sq = square(w, h), T = tall(w, h);
    const ns = lines(t.notifs).slice(0, 3).map(pair);
    const icon = B.logo ? `<span style="width:58px;height:58px;border-radius:14px;background:#fff;display:grid;place-items:center;overflow:hidden;flex:none"><img src="${esc(B.logo)}" alt="" style="max-width:46px;max-height:46px"></span>` : `<span class="fd" style="width:58px;height:58px;border-radius:14px;background:${B.primary};color:${on(B.primary, B.ink)};display:grid;place-items:center;font-size:34px;flex:none">${esc((B.name[0] || "b").toLowerCase())}</span>`;
    const cards = ns.map(([a, b], i) => `<div class="row" style="gap:22px;align-items:flex-start;background:rgba(245,245,245,${0.9 - i * 0.06});border-radius:34px;padding:24px 26px;${i ? "" : "box-shadow:0 20px 40px -20px rgba(0,0,0,.4)"}">${icon}<div style="flex:1;min-width:0"><div class="row" style="justify-content:space-between;font-size:26px;color:#3c3c43"><b style="color:#111">${esc(a)}</b><span>${i ? i * 4 + "m ago" : "now"}</span></div><div style="font-size:${sq ? 30 : 32}px;line-height:1.3;color:#111;margin-top:4px">${esc(b)}</div></div></div>`).join("");
    return root(d, w, h, `background:${B.ink};color:#fff`, `
      <div style="position:absolute;inset:0">${photo(d, "width:100%;height:100%;filter:brightness(.75)")}</div>
      <div style="position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.05) 40%,rgba(0,0,0,.35))"></div>
      <div class="col" style="position:absolute;inset:0;padding:${T ? 200 : sq ? 50 : 80}px 50px ${T ? 300 : 50}px;align-items:center">
        <div style="font-size:30px;font-weight:600;opacity:.95">${esc(t.date)}</div>
        <div style="font-size:${sq ? 170 : 210}px;font-weight:600;letter-spacing:-.04em;line-height:1">${esc(t.time)}</div>
        <div class="col" style="margin-top:auto;width:100%;gap:14px">${cards}</div>
      </div>`);
  },
};

const orderSummary: Template = {
  id: "order-summary", name: "Order summary (checkout)", stage: "bofu", group: "native", inspired: [82, 138],
  why: "Showing the cart with the discount already applied lets people picture checking out. COD seals it for India.",
  fields: [
    { key: "headline", label: "Headline" },
    { key: "code", label: "Coupon code" },
    { key: "perks", label: "Perks", kind: "list" },
    { key: "button", label: "Button" },
  ],
  sample: {
    en: { headline: "Your cart is ready. Are you?", code: "GLOW{off}", perks: "Cash on delivery available\nFree delivery in 3-5 days\nEasy 7-day returns", button: "Place order" },
    hl: { headline: "Cart ready hai. Aap?", code: "GLOW{off}", perks: "Cash on delivery available\n3-5 din mein free delivery\n7 din mein easy return", button: "Order karo" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const p = d.product.price || 499, was = d.product.was && d.product.was > p ? d.product.was : Math.round(p * 1.4);
    const line = (a: string, b: string, style = "") => `<div class="row" style="justify-content:space-between;font-size:${sq ? 28 : 32}px;padding:${sq ? 6 : 10}px 0;${style}"><span>${a}</span><span>${b}</span></div>`;
    return root(d, w, h, `background:${mix(B.primary, "#ffffff", 0.86)};color:#151515;padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;gap:${sq ? 22 : 34}px`, `
      <div class="fd" style="font-size:${fit(t.headline, sq ? 72 : 86, 28, 52)}px">${esc(t.headline)}</div>
      <div style="background:#fff;border-radius:34px;padding:${sq ? 30 : 40}px;box-shadow:0 30px 60px -34px rgba(0,0,0,.45)">
        <div class="row" style="justify-content:space-between;font-weight:700;font-size:30px;margin-bottom:20px"><span>Order summary</span>${logo(d, 36)}</div>
        <div class="row" style="gap:22px;border-bottom:1px solid #eee;padding-bottom:20px">${product(d, { w: sq ? 120 : 150, h: sq ? 120 : 150, r: 18, bg: "#F6F6F6" })}<div class="col" style="flex:1;gap:6px"><b style="font-size:${sq ? 30 : 34}px">${esc(d.product.name)}</b><span style="font-size:24px;color:#777">Qty 1</span></div><b style="font-size:34px">${rupee(p)}</b></div>
        <div style="padding-top:14px">
          ${line("MRP", `<span class="strike">${rupee(was)}</span>`)}
          ${line(`Coupon <span style="background:#E8F7EE;color:#138A36;font-weight:700;border:2px dashed #138A36;border-radius:10px;padding:2px 10px">${esc(t.code)}</span>`, `<b style="color:#138A36">− ${rupee(was - p)}</b>`)}
          ${line("Delivery", `<b style="color:#138A36">FREE</b>`)}
          ${line("<b>Total</b>", `<b>${rupee(p)}</b>`, "border-top:1px solid #eee;margin-top:8px;padding-top:16px;font-size:38px")}
        </div>
        <div style="margin-top:20px;background:${B.primary};color:${on(B.primary, B.ink)};border-radius:20px;text-align:center;padding:${sq ? 22 : 28}px;font-weight:800;font-size:36px">${esc(t.button)} · ${rupee(p)}</div>
      </div>
      <div class="col" style="gap:12px">${lines(t.perks).slice(0, 3).map((x) => `<div class="row" style="gap:14px;font-size:${sq ? 28 : 32}px;font-weight:600"><span style="color:#138A36;font-size:36px">✔</span>${esc(x)}</div>`).join("")}</div>`);
  },
};

const priceDrop: Template = {
  id: "price-drop", name: "Price drop", stage: "bofu", group: "offer", inspired: [17, 137],
  why: "The classic for a reason: old price crossed out, new price huge. Works best for people who already know you.",
  fields: [
    { key: "headline", label: "Headline" },
    { key: "sub", label: "Small line" },
    { key: "cta", label: "Button" },
  ],
  sample: {
    en: { headline: "Price drop on your favourite", sub: "{product} · this week only", cta: "Shop now" },
    hl: { headline: "Aapke favourite pe price drop", sub: "{product} · sirf is hafte", cta: "Abhi lo" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h), fg = on(B.primary, B.ink);
    const p = d.product.price || 499, was = d.product.was && d.product.was > p ? d.product.was : 0, pct = off(p, was);
    const ps = sq ? 520 : 680;
    const burst = pct ? `<div style="position:absolute;right:${sq ? 70 : 80}px;top:${sq ? 250 : tall(w, h) ? 520 : 330}px;width:${sq ? 230 : 260}px;height:${sq ? 230 : 260}px;transform:rotate(12deg);z-index:2"><svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><path d="${Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2, r = i % 2 ? 40 : 50; return `${i ? "L" : "M"}${50 + r * Math.cos(a)} ${50 + r * Math.sin(a)}`; }).join(" ")}Z" fill="#FFE45C" stroke="${B.ink}" stroke-width="2"/></svg><div class="fd" style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;font-size:${sq ? 62 : 70}px;line-height:.85;color:${B.ink}">${pct}%<br>OFF</div></div>` : "";
    return root(d, w, h, `background:${B.primary};color:${fg};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;align-items:center`, `
      <div class="row" style="width:100%;justify-content:space-between">${logo(d, 44, fg)}</div>
      <div class="fd" style="font-size:${fit(t.headline, sq ? 74 : 88, 28, 52)}px;text-align:center;margin-top:${sq ? 10 : 30}px">${esc(t.headline)}</div>
      <div style="margin-top:${sq ? 24 : 40}px">${product(d, { w: ps, h: ps, r: 40, shadow: true })}</div>${burst}
      <div class="row" style="gap:30px;align-items:baseline;margin-top:${sq ? 20 : 40}px">${was ? `<span class="fd strike" style="font-size:${sq ? 64 : 76}px">${rupee(was)}</span>` : ""}<span class="fd" style="font-size:${sq ? 130 : 160}px">${rupee(p)}</span></div>
      <div class="row" style="gap:24px;margin-top:auto"><span style="font-size:30px;font-weight:600">${esc(t.sub)}</span>${pill(t.cta, fg, B.primary, 30)}</div>`);
  },
};

const guarantee: Template = {
  id: "guarantee", name: "Guarantee seal", stage: "bofu", group: "offer", inspired: [4, 19],
  why: "A money-back promise as the headline removes the last fear before buying.",
  tip: "Only use this if you really offer the guarantee. Match the days to your policy.",
  fields: [
    { key: "seal", label: "Text around the seal" },
    { key: "big", label: "Big text in the seal" },
    { key: "headline", label: "Headline" },
    { key: "sub", label: "Small line" },
  ],
  sample: {
    en: { seal: "MONEY-BACK GUARANTEE · NO QUESTIONS ASKED · ", big: "30 DAYS", headline: "Love it, or your money back.", sub: "Try {product} for 30 days. If it's not for you, we refund every rupee." },
    hl: { seal: "MONEY-BACK GUARANTEE · KOI SAWAAL NAHI · ", big: "30 DIN", headline: "Pasand aaye, warna paisa wapas.", sub: "{product} 30 din use karo. Pasand nahi aaya toh pura paisa wapas." },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const S = sq ? 420 : 500, seal = (t.seal || "").repeat(3).slice(0, 90);
    return root(d, w, h, `background:${B.paper};color:${B.ink};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;align-items:center;text-align:center`, `
      <div class="row" style="width:100%;justify-content:center">${logo(d, 46)}</div>
      <div style="position:relative;width:${S}px;height:${S}px;margin-top:${sq ? 20 : 50}px">
        <svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="${B.primary}"/><circle cx="100" cy="100" r="70" fill="none" stroke="${on(B.primary, B.ink)}" stroke-width="1.5" stroke-dasharray="2 4"/><defs><path id="sealp" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0"/></defs><text font-size="11.5" font-weight="800" letter-spacing="1.6" fill="${on(B.primary, B.ink)}" font-family="Inter, sans-serif"><textPath href="#sealp">${esc(seal)}</textPath></text></svg>
        <div class="fd" style="position:absolute;inset:0;display:grid;place-items:center;font-size:${fit(t.big, sq ? 96 : 116, 7, 60)}px;color:${on(B.primary, B.ink)};line-height:.9;padding:0 25%">${esc(t.big)}</div>
      </div>
      <div class="fd" style="font-size:${fit(t.headline, sq ? 78 : 92, 28, 54)}px;margin-top:${sq ? 24 : 44}px">${esc(t.headline)}</div>
      <div style="font-size:${sq ? 30 : 34}px;max-width:820px;margin-top:18px;opacity:.85">${esc(t.sub)}</div>
      <div class="row" style="margin-top:auto;gap:20px">${product(d, { w: sq ? 120 : 160, h: sq ? 120 : 160, r: 20 })}<b style="font-size:32px">${esc(d.product.name)} · ${price(d)}</b></div>`);
  },
};

const stockBar: Template = {
  id: "stock-bar", name: "Last batch stock bar", stage: "bofu", group: "offer", inspired: [35, 67, 126],
  why: "A progress bar makes scarcity visible. Nobody wants to be the person who missed the last batch.",
  tip: "Use your real stock numbers. Fake scarcity breaks trust (and Meta's ad rules).",
  fields: [
    { key: "headline", label: "Headline" },
    { key: "percent", label: "% sold" },
    { key: "left", label: "Units left line" },
    { key: "sub", label: "Small line" },
  ],
  sample: {
    en: { headline: "Final call. Last batch of the year.", percent: "87", left: "Only 143 bottles left", sub: "{product} · back in March" },
    hl: { headline: "Last call. Saal ka aakhri batch.", percent: "87", left: "Sirf 143 bottles bachi hain", sub: "{product} · ab March mein" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const pc = Math.max(5, Math.min(100, Number(t.percent) || 80));
    return root(d, w, h, `background:${B.ink};color:#fff;padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column`, `
      <div class="row" style="justify-content:space-between">${logo(d, 44, "#fff")}${pill("● LIVE", "#E53935", "#fff", 24)}</div>
      <div class="fd" style="font-size:${fit(t.headline, sq ? 90 : 108, 26, 60)}px;margin-top:${sq ? 26 : 50}px">${esc(t.headline)}</div>
      <div style="flex:1;min-height:0;margin-top:${sq ? 26 : 40}px">${product(d, { w: "100%", h: "100%", r: 30, fill: true })}</div>
      <div class="row" style="justify-content:space-between;margin-top:30px;font-size:34px;font-weight:700"><span>${esc(t.left)}</span><span style="color:${B.primary}">${pc}% sold</span></div>
      <div style="height:44px;border-radius:999px;background:rgba(255,255,255,.15);margin-top:16px;overflow:hidden"><div style="height:100%;width:${pc}%;border-radius:999px;background:repeating-linear-gradient(135deg,${B.primary} 0 26px,${mix(B.primary, "#ffffff", 0.25)} 26px 52px)"></div></div>
      <div style="font-size:28px;opacity:.75;margin-top:18px">${esc(t.sub)}</div>`);
  },
};

const wanted: Template = {
  id: "wanted-poster", name: "“Wanted” poster", stage: "bofu", group: "notes", inspired: [94],
  why: "A playful poster turns a discount into a story, and the big “reward” line is the offer.",
  fields: [
    { key: "title", label: "Big word" },
    { key: "reason", label: "Wanted for" },
    { key: "rewardLabel", label: "Reward label" },
    { key: "reward", label: "Reward (the offer)" },
  ],
  sample: {
    en: { title: "WANTED", reason: "for making every other serum look bad", rewardLabel: "REWARD", reward: "{off}% OFF" },
    hl: { title: "WANTED", reason: "baaki saare serums ko bekaar dikhane ke liye", rewardLabel: "INAAM", reward: "{off}% OFF" },
  },
  render(d, w, h) {
    const B = d.brand, t = d.t, sq = square(w, h), T = tall(w, h);
    const pw = sq ? 720 : 840, top = T ? 230 : sq ? 40 : 60, ph = sq ? 1000 : T ? 1380 : 1230;
    return root(d, w, h, `background:${B.primary}`, `
      <div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(0,0,0,.08) 0 2px,transparent 2px 120px)"></div>
      <div class="col" style="position:absolute;left:${(w - pw) / 2}px;top:${top}px;width:${pw}px;height:${ph}px;background:radial-gradient(circle at 50% 40%,#F1E2BE,#D9C08C);transform:rotate(1.5deg);box-shadow:0 30px 60px -30px rgba(0,0,0,.6);padding:${sq ? 40 : 60}px 60px;align-items:center;color:#3B2412;text-align:center;border:3px solid #B8975C">
        <div class="fs" style="font-size:${fitLine(t.title, pw - 120, sq ? 170 : 210, 0.66)}px;font-weight:700;line-height:.85;letter-spacing:.02em;white-space:nowrap">${esc(t.title)}</div>
        <div style="border:10px solid #3B2412;margin-top:${sq ? 20 : 30}px">${product(d, { w: pw - 260, h: sq ? 320 : T ? 560 : 460, r: 0, fill: true, style: "filter:sepia(.45) contrast(1.05)" })}</div>
        <div class="fs" style="font-size:${fit(t.reason, sq ? 42 : 56, 40, 32)}px;font-style:italic;margin-top:${sq ? 16 : 24}px">${esc(t.reason)}</div>
        <div class="fs" style="font-size:${sq ? 54 : 64}px;font-weight:700;letter-spacing:.1em;margin-top:auto;border-top:3px solid #3B2412;padding-top:16px;width:100%">${esc(t.rewardLabel)}</div>
        <div class="fd" style="font-size:${fit(t.reward, sq ? 120 : 140, 8, 70)}px;color:#A3261B">${esc(t.reward)}</div>
      </div>`);
  },
};

const shipping: Template = {
  id: "shipping-label", name: "Shipping label", stage: "bofu", group: "native", inspired: [93],
  why: "A courier label makes buying feel done: the parcel is already addressed to them. Perfect for COD.",
  fields: [
    { key: "headline", label: "Marker headline" },
    { key: "to", label: "Ship to" },
    { key: "badge", label: "Big badge" },
    { key: "offer", label: "Offer line" },
  ],
  sample: {
    en: { headline: "Already packed. Just say yes.", to: "YOU\n(yes, you, the one still scrolling)", badge: "COD", offer: "Free delivery · {off}% off this week" },
    hl: { headline: "Pack ho chuka hai. Bas haan bolo.", to: "AAP\n(haan aap, jo abhi bhi scroll kar rahe ho)", badge: "COD", offer: "Free delivery · is hafte {off}% off" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    return root(d, w, h, `background:linear-gradient(160deg,#C99B67,#B5844F);padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;gap:${sq ? 26 : 40}px`, `
      <div style="position:absolute;left:0;right:0;top:${h * 0.18}px;height:90px;background:rgba(240,215,170,.55);transform:rotate(-2deg)"></div>
      <div class="fm" style="position:relative;font-size:${fit(t.headline, sq ? 74 : 86, 28, 52)}px;color:#2a1a0c;transform:rotate(-2deg)">${esc(t.headline)}</div>
      <div class="fc" style="position:relative;background:#fff;border:4px solid #111;color:#111;display:flex;flex-direction:column">
        <div class="row" style="border-bottom:4px solid #111"><div style="flex:1;padding:18px 24px;font-size:24px"><b>FROM:</b><br>${esc(B.name)}<br>${esc(B.site || "")}</div><div class="fd" style="width:${sq ? 220 : 260}px;border-left:4px solid #111;display:grid;place-items:center;font-size:${sq ? 90 : 110}px;background:#111;color:#fff">${esc(t.badge)}</div></div>
        <div style="padding:22px 24px;border-bottom:4px solid #111;font-size:${sq ? 34 : 40}px;line-height:1.3"><b style="font-size:24px">SHIP TO:</b><br>${br(t.to)}</div>
        <div class="row" style="gap:24px;padding:20px 24px;align-items:center">${product(d, { w: sq ? 170 : 220, h: sq ? 170 : 220, r: 8 })}<div class="col" style="flex:1;gap:14px"><b style="font-size:30px">${esc(d.product.name)}</b><span style="font-size:26px">${esc(t.offer)}</span><div style="height:70px;background:repeating-linear-gradient(90deg,#111 0 4px,transparent 4px 7px,#111 7px 9px,transparent 9px 14px,#111 14px 20px,transparent 20px 23px)"></div></div></div>
      </div>
      <div class="fd" style="position:relative;align-self:flex-end;border:6px solid #C81E1E;color:#C81E1E;padding:10px 26px;font-size:48px;transform:rotate(-8deg);letter-spacing:.06em">OUT FOR DELIVERY</div>`);
  },
};

const sponsored: Template = {
  id: "sponsored-result", name: "Sponsored search result", stage: "bofu", group: "native", inspired: [52, 122],
  why: "People who search are ready to buy. A search result with the offer and sitelinks looks like the answer.",
  fields: [
    { key: "query", label: "What they searched" },
    { key: "title", label: "Result title" },
    { key: "desc", label: "Description", kind: "long" },
    { key: "links", label: "Sitelinks", kind: "list" },
  ],
  sample: {
    en: { query: "best serum for damaged skin barrier india", title: "{product} | {off}% Off Today | Free Delivery + COD", desc: "Fragrance-free barrier serum made for Indian weather. Order today, pay on delivery. Easy 7-day returns.", links: "Shop now\nReviews\nIngredients\nTrack order" },
    hl: { query: "damaged skin barrier ke liye best serum india", title: "{product} | Aaj {off}% Off | Free Delivery + COD", desc: "Indian mausam ke liye fragrance-free barrier serum. Aaj order karo, delivery pe pay karo. 7 din easy return.", links: "Abhi lo\nReviews\nIngredients\nOrder track karo" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const ghost = `<div style="opacity:.35"><div style="height:22px;width:38%;background:#c7c7c7;border-radius:6px"></div><div style="height:34px;width:80%;background:#aab4e8;border-radius:6px;margin:16px 0"></div><div style="height:20px;width:92%;background:#d6d6d6;border-radius:6px"></div><div style="height:20px;width:70%;background:#d6d6d6;border-radius:6px;margin-top:10px"></div></div>`;
    return root(d, w, h, `background:#fff;color:#202124;padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;gap:${sq ? 26 : 36}px`, `
      <div class="row" style="gap:22px;border:1px solid #dfe1e5;border-radius:999px;padding:24px 30px;box-shadow:0 2px 8px rgba(32,33,36,.18);font-size:34px">${search("#5f6368", 34)}<span style="flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${esc(t.query)}</span></div>
      <div class="row" style="gap:40px;font-size:26px;color:#5f6368;border-bottom:1px solid #ebebeb;padding-bottom:14px"><b style="color:#1a0dab;border-bottom:4px solid #1a0dab;padding-bottom:12px">All</b><span>Shopping</span><span>Images</span><span>News</span></div>
      <div style="border:2px solid ${mix(B.primary, "#ffffff", 0.5)};border-radius:24px;padding:${sq ? 26 : 34}px;background:${mix(B.primary, "#ffffff", 0.95)}">
        <b style="font-size:24px">Sponsored</b>
        <div class="row" style="gap:18px;margin:14px 0">${B.logo ? `<span style="width:56px;height:56px;border-radius:50%;border:1px solid #ddd;display:grid;place-items:center;overflow:hidden;background:#fff"><img src="${esc(B.logo)}" alt="" style="max-width:40px;max-height:40px"></span>` : avatar(B.name, 56, B.primary)}<div class="col"><span style="font-size:28px">${esc(B.name)}</span><span style="font-size:24px;color:#4d5156">https://${esc(B.site || "")}</span></div></div>
        <div style="font-size:${fit(t.title, sq ? 44 : 50, 60, 34)}px;color:#1a0dab;line-height:1.25">${esc(t.title)}</div>
        <div class="row" style="gap:26px;margin-top:20px;align-items:flex-start">${product(d, { w: sq ? 170 : 210, h: sq ? 170 : 210, r: 16, bg: "#F6F6F6" })}<div style="flex:1;font-size:${sq ? 28 : 31}px;line-height:1.45;color:#4d5156">${esc(t.desc)}<div class="row" style="gap:12px;margin-top:12px;font-size:28px;color:#202124">${d.product.price ? `<b>${rupee(d.product.price)}</b>` : ""}${d.product.was ? `<span class="strike">${rupee(d.product.was)}</span>` : ""}<span>· Free delivery</span></div></div></div>
        <div class="row" style="gap:14px;flex-wrap:wrap;margin-top:22px">${lines(t.links).slice(0, 4).map((l) => `<span style="border:1px solid #dadce0;border-radius:999px;padding:12px 24px;font-size:26px;color:#1a0dab;background:#fff">${esc(l)}</span>`).join("")}</div>
      </div>
      ${sq ? "" : ghost}${tall(w, h) ? ghost : ""}`);
  },
};

const bundles: Template = {
  id: "bundle-tiers", name: "Bundle tiers", stage: "bofu", group: "offer", inspired: [53, 139],
  why: "Three choices with one marked “most popular” makes people pick a bundle instead of deciding whether to buy.",
  fields: [
    { key: "headline", label: "Headline" },
    { key: "tiers", label: "Tiers", kind: "list", hint: "Name | price | old price | tag (tag optional)" },
    { key: "note", label: "Small line" },
  ],
  sample: {
    en: { headline: "Pick your pack", tiers: "1 bottle | {price} | {was}\n2 bottles | ₹1,099 | ₹1,798 | Most popular\n3 bottles | ₹1,499 | ₹2,697 | Best value", note: "COD · Free delivery on all packs" },
    hl: { headline: "Apna pack chuno", tiers: "1 bottle | {price} | {was}\n2 bottles | ₹1,099 | ₹1,798 | Sabse popular\n3 bottles | ₹1,499 | ₹2,697 | Best value", note: "COD · Har pack pe free delivery" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h), stack = !sq;
    const tiers = lines(t.tiers).slice(0, 3).map((l) => l.split("|").map((x) => x.trim()));
    const best = tiers.findIndex((x) => x[3]) >= 0 ? tiers.findIndex((x) => /popular/i.test(x[3] || "")) : 1;
    const card = (x: string[], i: number) => {
      const hot = i === (best < 0 ? 1 : best);
      return `<div class="${stack ? "row" : "col"}" style="flex:1;position:relative;gap:${stack ? 26 : 14}px;align-items:center;background:${hot ? B.primary : "#fff"};color:${hot ? on(B.primary, B.ink) : B.ink};border:4px solid ${hot ? B.ink : "#e6dfd6"};border-radius:30px;padding:${stack ? "24px 30px" : "34px 18px"};${hot && !stack ? "transform:translateY(-16px);" : ""}">
        ${x[3] ? `<span style="position:absolute;top:-22px;${stack ? "right:30px" : "left:50%;transform:translateX(-50%)"};background:${B.ink};color:#fff;font-size:22px;font-weight:800;padding:8px 16px;border-radius:999px;white-space:nowrap">${esc(x[3])}</span>` : ""}
        <div class="row" style="gap:-20px">${Array.from({ length: Math.min(3, i + 1) }, (_, k) => `<div style="margin-left:${k ? -50 : 0}px">${product(d, { w: stack ? 120 : 110, h: stack ? 120 : 110, r: 18, style: `border:3px solid ${hot ? B.ink : "#eee"}` })}</div>`).join("")}</div>
        <div class="col" style="gap:4px;${stack ? "flex:1" : "align-items:center;text-align:center"}"><b style="font-size:34px">${esc(x[0] || "")}</b>${x[2] ? `<span class="strike" style="font-size:26px">${esc(x[2])}</span>` : ""}</div>
        <b class="fd" style="font-size:${stack ? 62 : 54}px">${esc(x[1] || "")}</b></div>`;
    };
    return root(d, w, h, `background:${B.paper};color:${B.ink};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;gap:${sq ? 30 : 46}px`, `
      <div class="row" style="justify-content:space-between">${logo(d, 44)}</div>
      <div class="fd" style="font-size:${fit(t.headline, sq ? 84 : 100, 18, 56)}px">${esc(t.headline)}</div>
      <div style="display:flex;flex-direction:${stack ? "column" : "row"};gap:${stack ? 34 : 18}px;${stack ? "" : "align-items:flex-end;margin-top:20px"}">${tiers.map(card).join("")}</div>
      <div style="margin-top:auto;font-size:30px;font-weight:600;text-align:center">${esc(t.note)}</div>`);
  },
};

const yearMe: Template = {
  id: "last-year-me", name: "Last year me vs this year me", stage: "bofu", group: "compare", inspired: [76, 135],
  why: "People buy a better version of themselves. A “then vs now” split with the price makes the choice obvious.",
  fields: [
    { key: "leftLabel", label: "Left label" },
    { key: "left", label: "Left list", kind: "list" },
    { key: "rightLabel", label: "Right label" },
    { key: "right", label: "Right list", kind: "list" },
    { key: "offer", label: "Bottom line" },
  ],
  sample: {
    en: { leftLabel: "2026 me", left: "8-step routine\nStill breaking out\n₹4,000 on random serums", rightLabel: "2027 me", right: "1 serum, done\nCalm, happy skin\n{price} on {product}", offer: "Start 2027 me today · {off}% off" },
    hl: { leftLabel: "2026 wali main", left: "8-step routine\nPhir bhi breakouts\n₹4,000 random serums pe", rightLabel: "2027 wali main", right: "Ek serum, bas\nShaant, khush skin\n{price} {product} pe", offer: "2027 wali aap aaj se · {off}% off" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const col = (lab: string, list: string, good: boolean) => `<div class="col" style="flex:1;gap:18px;padding:34px 30px;border-radius:30px;background:${good ? B.primary : "#2A2522"};color:${good ? on(B.primary, B.ink) : "#bdb4aa"}">
      <b class="fd" style="font-size:${sq ? 56 : 66}px">${esc(lab)}</b>
      ${lines(list).slice(0, 3).map((x) => `<span style="font-size:${sq ? 32 : 36}px;font-weight:600;${good ? "" : "text-decoration:line-through"}">${esc(x)}</span>`).join("")}
      ${good ? `<div style="margin-top:auto">${product(d, { w: "100%", h: sq ? 200 : tall(w, h) ? 420 : 300, r: 22, fill: true })}</div>` : `<div style="margin-top:auto;height:${sq ? 200 : tall(w, h) ? 420 : 300}px;border-radius:22px;background:repeating-linear-gradient(45deg,#332d29 0 20px,#2A2522 20px 40px)"></div>`}</div>`;
    return root(d, w, h, `background:#141110;color:#fff;padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;gap:30px`, `
      <div class="row" style="justify-content:space-between">${logo(d, 44, "#fff")}</div>
      <div class="row" style="gap:20px;align-items:stretch;flex:1">${col(t.leftLabel, t.left, false)}${col(t.rightLabel, t.right, true)}</div>
      <div class="fd" style="text-align:center;font-size:${fit(t.offer, 56, 30, 38)}px;color:${B.primary}">${esc(t.offer)}</div>`);
  },
};

const inbox: Template = {
  id: "email-inbox", name: "Email inbox", stage: "bofu", group: "native", inspired: [92, 120],
  why: "Everyone scans their inbox for the one email worth opening. Make your offer that email.",
  fields: [
    { key: "subject", label: "Your email subject" },
    { key: "preview", label: "Preview text" },
    { key: "others", label: "Other emails", kind: "list", hint: "Sender | subject" },
  ],
  sample: {
    en: { subject: "We messed up (it's {off}% off now)", preview: "Long story short: {product} is on sale till midnight…", others: "Bank alerts | Your monthly statement is ready\nWork | Re: Re: Re: deck final_v7\nFood app | Your order is on the way\nNewsletter | 10 things to read this week" },
    hl: { subject: "Galti ho gayi (ab {off}% off hai)", preview: "Seedhi baat: {product} raat 12 baje tak sale pe hai…", others: "Bank alerts | Aapka monthly statement ready hai\nWork | Re: Re: Re: deck final_v7\nFood app | Aapka order raaste mein hai\nNewsletter | Is hafte padhne layak 10 cheezein" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const others = lines(t.others).slice(0, sq ? 3 : tall(w, h) ? 5 : 4).map(pair);
    const row = (s: string, subj: string, prev: string, i: number, hot = false) => `<div class="row" style="gap:24px;align-items:flex-start;padding:${sq ? 20 : 26}px 30px;background:${hot ? "#FFF6D6" : "#fff"};border-bottom:1px solid #eee;${hot ? `border-left:10px solid ${B.primary};box-shadow:0 20px 40px -24px rgba(0,0,0,.35);position:relative;z-index:1;transform:scale(1.03)` : "opacity:.55"}">
      ${avatar(s, 70, hot ? B.primary : ["#8AB4F8", "#F28B82", "#81C995", "#FDD663", "#C58AF9"][i % 5])}
      <div style="flex:1;min-width:0"><div class="row" style="justify-content:space-between"><b style="font-size:32px">${esc(s)}</b><span style="font-size:24px;color:#5f6368">${hot ? "now" : `${9 - i}:${10 + i * 7} am`}</span></div>
      <div style="font-size:${hot ? 34 : 30}px;${hot ? "font-weight:800" : ""};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(subj)}</div>
      <div style="font-size:26px;color:#5f6368;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(prev)}</div></div>${hot ? `<span style="width:20px;height:20px;border-radius:50%;background:#1a73e8;margin-top:12px"></span>` : ""}</div>`;
    return root(d, w, h, `background:#F6F8FC;color:#202124;padding:${P.t}px 0 ${P.b}px;display:flex;flex-direction:column`, `
      <div class="row" style="justify-content:space-between;padding:0 30px 24px"><b style="font-size:52px">Inbox</b><span style="font-size:26px;color:#5f6368;background:#fff;border-radius:999px;padding:12px 22px">${others.length + 1} new</span></div>
      <div>${row(B.name, t.subject, t.preview, 0, true)}${others.map(([s, sub], i) => row(s, sub, "…", i + 1)).join("")}</div>
      <div class="row" style="margin-top:auto;gap:24px;padding:0 30px;justify-content:center">${product(d, { w: sq ? 140 : 200, h: sq ? 140 : 200, r: 24, shadow: true })}<b class="fd" style="font-size:${sq ? 44 : 52}px">${esc(d.product.name)}</b></div>`);
  },
};


// A full-bleed AI photo with crisp, code-drawn words on top: the look of a ChatGPT-made ad,
// but the spelling and prices are always exact and every word stays editable.
const photoHero: Template = {
  id: "photo-hero", name: "Photo hero", stage: "bofu", group: "offer", inspired: [],
  why: "A beautiful lifestyle photo stops the scroll; a bold headline, the price and one button close the sale. The classic premium D2C ad.",
  tip: "Works best with an AI photoshoot that leaves calm space at the top.",
  usesPhoto: true,
  fields: [
    { key: "headline", label: "Headline", hint: "Use a full stop to split it into two lines, e.g. “Deck the halls. Drop the needle.”" },
    { key: "sub", label: "Line under it" },
    { key: "cta", label: "Button" },
    { key: "badge", label: "Sticker (leave empty for none)" },
  ],
  sample: {
    en: { headline: "Deck the halls. Drop the needle.", sub: "Vintage looks, Bluetooth sound.", cta: "Shop now", badge: "" },
    hl: { headline: "Is Christmas, gift karo vibe.", sub: "Vintage look, Bluetooth sound.", cta: "Abhi dekho", badge: "" },
  },
  render(d, w, h) {
    const t = d.t, P = pad(w, h), T = tall(w, h);
    let raw: unknown = {};
    try { raw = JSON.parse(t._layout || "{}"); } catch { /* default layout */ }
    const L = cleanLayout(raw);
    const center = L.align === "center";
    const badgeMode = t.badge ? L.badge : "none";
    const grow = L.size === "xl" ? 1.3 : L.size === "l" ? 1.15 : 1;
    const parts = String(t.headline || "").split(/(?<=[.!?])\s+/).filter(Boolean);
    const [l1, l2] = parts.length > 1 ? [parts[0], parts.slice(1).join(" ")] : [parts[0] || "", ""];
    const split = L.textPos === "split" && !T;
    const hs = Math.round(fit((t.headline || "").replace(/\s+/g, " "), T ? 96 : split ? 70 : 84, 22, 46) * grow);
    const cut = L.look === "cutout";
    const bg = cut ? L.bg || mix(d.brand.primary, "#FFFFFF", 0.86) : "#111111";
    // "above"/"below": the words sit in their own solid band, never over the photo
    const banded = L.textPos === "above" || L.textPos === "below";
    const panel = banded ? (L.bg || (cut ? bg : "#141110")) : bg;
    const solid = cut || banded, lightPanel = isLight(panel);
    const txt = solid ? on(panel) : "#FFFFFF"; // words are dark on a light plain background
    const accent = L.headColor || (solid && lightPanel ? d.brand.primary : mix(d.brand.primary, "#FFFFFF", 0.35));
    const pc = L.priceColor || d.brand.primary, cc = L.ctaColor || d.brand.primary;
    const pct = off(d.product.price, d.product.was);
    const p = rupee(d.product.price), was = pct ? rupee(d.product.was) : "";
    const font = FONTS[L.font] || FONTS.archivo;
    const shadow = solid ? "none" : "0 4px 30px rgba(0,0,0,.45)";
    const badgeW = T ? 190 : 170;
    const textRight = badgeMode === "corner" && (L.textPos === "top" || L.textPos === "split") ? badgeW + (center ? 20 : 30) : 0;
    const pk = L.priceSize === "l" ? 1.3 : 1;

    // ── pieces ──
    const brandRow = L.logo === "hide" ? "" : `<div style="margin-bottom:${T ? 34 : 26}px;${L.logo === "center" ? "align-self:center;text-align:center;width:100%" : ""}">${logo(d, L.logoSize === "l" ? 70 : L.logoSize === "s" ? 32 : 44, solid ? on(panel) : "#FFFFFF")}</div>`;
    const pills = L.pills.length ? `<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:${Math.round(hs * 0.32)}px;${center ? "justify-content:center" : ""}">${L.pills.map((x) => `<span style="background:${solid && lightPanel ? "#FFFFFF" : "rgba(255,255,255,.14)"};${solid && lightPanel ? `border:2px solid ${mix(panel, "#000000", 0.12)};` : "backdrop-filter:blur(6px);"}color:${txt};border-radius:999px;padding:10px 20px;font:700 ${T ? 30 : 26}px/1 var(--f-inter,Inter),sans-serif">✓ ${esc(x)}</span>`).join("")}</div>` : "";
    const under = badgeMode === "under" ? `<span style="display:inline-block;margin-top:${Math.round(hs * 0.35)}px;background:#FFD23F;color:#141110;border-radius:999px;padding:14px 26px;font:900 ${T ? 38 : 34}px/1 var(--f-archivo,Archivo),sans-serif;transform:rotate(-3deg)">${esc(t.badge)}</span>` : "";
    const textBlock = `
      <div style="${center ? `padding:0 ${textRight}px` : `padding-right:${textRight}px`}">
        <h1 style="margin:0;font-family:${font};font-weight:${L.font === "serif" ? 400 : 900};font-size:${hs}px;line-height:1.02;letter-spacing:${L.font === "archivo" ? "-.025em" : "0"};color:${txt};text-shadow:${shadow}">${esc(l1)}${l2 ? `<br><span style="color:${accent}">${esc(l2)}</span>` : ""}</h1>
        ${t.sub ? `<p style="margin:${Math.round(hs * 0.3)}px 0 0;color:${txt};font:italic 500 ${Math.round(Math.min(hs, 96) * 0.42)}px/1.25 var(--f-inter,Inter),Inter,sans-serif;text-shadow:${solid ? "none" : "0 2px 16px rgba(0,0,0,.5)"}">${esc(t.sub)}</p>` : ""}
      </div>${pills}${under}`;
    const circleSvg = (wpx: number | string, hpx: number | string, col: string) => `<svg width="${wpx}" height="${hpx}" viewBox="0 0 200 100" preserveAspectRatio="none" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-4deg);overflow:visible;pointer-events:none" aria-hidden="true"><path d="M20 52 C 18 18, 170 8, 186 44 C 198 80, 60 98, 24 74 C 8 62, 30 30, 70 22" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/></svg>`;
    const priceInner = L.price === "none" ? "" : L.price === "discount" && pct
      ? `<span style="background:${pc};color:${on(pc)};border-radius:999px;padding:${T ? 24 : 20}px ${T ? 44 : 38}px;font:900 ${Math.round((T ? 60 : 54) * pk)}px/1 var(--f-archivo,Archivo),sans-serif;box-shadow:0 14px 30px -12px rgba(0,0,0,.5)">${pct}% OFF</span>`
      : p ? `<span style="display:inline-flex;align-items:baseline;gap:16px;background:${pc};color:${on(pc)};border-radius:999px;padding:${T ? 24 : 20}px ${T ? 40 : 34}px;box-shadow:0 14px 30px -12px rgba(0,0,0,.5)"><b style="font:900 ${Math.round((T ? 64 : 56) * pk)}px/1 var(--f-archivo,Archivo),sans-serif">${p}</b>${was ? `<s style="font:600 ${Math.round((T ? 34 : 30) * pk)}px/1 var(--f-inter,Inter),Inter,sans-serif;opacity:.8">${was}</s>` : ""}${L.price === "both" && pct ? `<b style="font:800 ${T ? 34 : 30}px/1 var(--f-inter,Inter),Inter,sans-serif">· ${pct}% OFF</b>` : ""}</span>` : "";
    const price = priceInner ? `<span style="position:relative;display:inline-block">${priceInner}${L.circle === "price" ? circleSvg("122%", "165%", "#FFD23F") : ""}</span>` : "";
    const coupon = L.coupon ? `<span style="border:3px dashed ${txt};color:${txt};border-radius:16px;padding:12px 22px;font:800 ${T ? 32 : 28}px/1 var(--f-courier,'Courier Prime'),monospace;background:${solid && lightPanel ? "#FFFFFF" : "rgba(0,0,0,.25)"}">Use code ${esc(L.coupon)}</span>` : "";
    const ctaOn = L.cta !== "none" && t.cta;
    const stack = L.cta === "center"; // otherwise price and button sit side by side
    const ctaBg = stack && price && !L.ctaColor && !(solid && lightPanel) ? "#FFFFFF" : cc;
    const cta = ctaOn ? `<span style="background:${ctaBg};color:${on(ctaBg)};border-radius:999px;padding:${T ? 26 : 22}px ${T ? 48 : 42}px;font:800 ${T ? 40 : 36}px/1 var(--f-inter,Inter),Inter,sans-serif;box-shadow:0 14px 30px -12px rgba(0,0,0,.5);white-space:nowrap">${esc(t.cta)}</span>` : "";
    const foot = [L.site, L.handle].filter(Boolean).map(esc).join("  ·  ");
    const bottomRow = `<div style="display:flex;align-items:center;gap:${stack ? 16 : 20}px;${stack ? "flex-direction:column;justify-content:center" : center ? "justify-content:center;gap:28px" : "justify-content:space-between"};flex-wrap:wrap">
        ${stack ? price + coupon : `<span style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">${price}${coupon}</span>`}${cta}</div>${foot ? `<p style="margin:14px 0 0;text-align:center;color:${txt};opacity:.85;font:600 ${T ? 28 : 24}px/1 var(--f-inter,Inter),sans-serif">${foot}</p>` : ""}`;

    // ── the picture ──
    const filt = `brightness(${L.bright}) saturate(${L.sat})`;
    const panelPic = cut
      ? `<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 55%,${mix(bg, "#FFFFFF", 0.5)},${bg} 75%)"></div><div style="position:absolute;inset:6% 10%;display:grid;place-items:center;transform:scale(${L.zoom})"><img src="${esc(d.product.image || d.photo || "")}" alt="" style="max-width:100%;max-height:100%;object-fit:contain;mix-blend-mode:multiply;filter:${filt}"></div>`
      : photo(d, `position:absolute;inset:0;width:100%;height:100%;transform:scale(${L.zoom});transform-origin:50% 55%;filter:${filt}`);
    const picture = cut
      ? `<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 62%,${mix(bg, "#FFFFFF", 0.5)},${bg} 70%)"></div>
         <div style="position:absolute;left:${split ? "46%" : "12%"};right:${split ? "4%" : "12%"};top:${L.textPos === "bottom" ? "8%" : split ? "14%" : "34%"};bottom:${L.textPos === "bottom" ? "40%" : split ? "14%" : "16%"};display:grid;place-items:center;transform:scale(${L.zoom})">
           <img src="${esc(d.product.image || d.photo || "")}" alt="" style="max-width:100%;max-height:100%;object-fit:contain;mix-blend-mode:multiply;filter:${filt}">
           <div style="position:absolute;bottom:2%;left:22%;right:22%;height:5%;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.28),transparent);z-index:-1"></div>
         </div>`
      : `${photo(d, `position:absolute;inset:0;width:100%;height:100%;transform:scale(${L.zoom});transform-origin:50% 65%;filter:${filt}`)}
         <div style="position:absolute;inset:0;background:${shade(L.textPos, L.shade === "strong", T)}"></div>`;
    const arrowBit = L.arrow ? `<div style="position:absolute;max-width:44%;${split ? "left:8%;top:62%" : L.textPos === "bottom" ? `left:7%;top:${T ? 22 : 16}%` : "left:7%;top:52%"};display:flex;flex-direction:column;align-items:flex-start;gap:4px;transform:rotate(-4deg);z-index:2">
        <span style="font:700 ${T ? 64 : 56}px/1 var(--f-caveat,Caveat),cursive;color:${cut ? d.brand.ink : "#FFFFFF"};text-shadow:${cut ? "none" : "0 2px 12px rgba(0,0,0,.6)"}">${esc(L.arrow)}</span>
        <span style="margin-left:60px">${arrow(cut ? d.brand.ink : "#FFFFFF", 180)}</span></div>` : "";
    const productCircle = L.circle === "product" ? `<div style="position:absolute;left:50%;top:${L.textPos === "bottom" ? "32%" : "62%"};width:0;height:0">${circleSvg(Math.round(w * 0.62), Math.round(h * 0.42), "#FFD23F")}</div>` : "";
    const corner = badgeMode === "corner" ? `<div style="position:absolute;right:${P.x}px;top:${P.t + (T ? 40 : 10)}px;width:${badgeW}px;height:${badgeW}px;border-radius:50%;background:#FFD23F;color:#141110;display:grid;place-items:center;text-align:center;font:900 ${T ? 44 : 40}px/1 var(--f-archivo,Archivo),sans-serif;transform:rotate(10deg);box-shadow:0 12px 30px -10px rgba(0,0,0,.5);padding:16px;z-index:2">${esc(t.badge)}</div>` : "";
    const frame = L.frame ? `<div style="position:absolute;inset:18px;border:14px solid ${L.frame};border-radius:20px;pointer-events:none;z-index:3"></div>` : "";

    // ── arrangement ──
    const col = center ? "text-align:center;display:flex;flex-direction:column;align-items:center" : "display:flex;flex-direction:column;align-items:flex-start";
    if (banded) {
      const head = `<div style="padding:${P.t}px ${P.x}px ${T ? 40 : 30}px;${col};background:${panel}">${brandRow}${textBlock}</div>`;
      const pic = `<div style="flex:1;min-height:0;position:relative;overflow:hidden">${panelPic}${arrowBit}${productCircle}${badgeMode === "corner" ? `<div style="position:absolute;right:${P.x}px;top:24px;width:${badgeW}px;height:${badgeW}px;border-radius:50%;background:#FFD23F;color:#141110;display:grid;place-items:center;text-align:center;font:900 ${T ? 44 : 40}px/1 var(--f-archivo,Archivo),sans-serif;transform:rotate(10deg);box-shadow:0 12px 30px -10px rgba(0,0,0,.5);padding:16px">${esc(t.badge)}</div>` : ""}</div>`;
      const footer = `<div style="padding:${T ? 34 : 26}px ${P.x}px ${P.b}px;background:${panel}">${bottomRow}</div>`;
      return root(d, w, h, `background:${panel};overflow:hidden;display:flex;flex-direction:column`, L.textPos === "below"
        ? `${pic}<div style="background:${panel}">${head.replace(`padding:${P.t}px`, `padding:${T ? 40 : 30}px`)}${footer}</div>${frame}`
        : `${head}${pic}${footer}${frame}`);
    }
    let body: string;
    if (split) {
      body = `<div style="position:absolute;left:${P.x}px;top:${P.t}px;bottom:${P.b}px;width:46%;display:flex;flex-direction:column;justify-content:space-between;${center ? "align-items:center;text-align:center" : ""}">
          <div style="${col}">${brandRow}${textBlock}</div>
          <div style="width:100%">${bottomRow}</div></div>`;
    } else if (L.textPos === "bottom") {
      body = `<div style="position:absolute;left:${P.x}px;right:${P.x}px;top:${P.t}px;${col}">${brandRow}</div>
        <div style="position:absolute;left:${P.x}px;right:${P.x}px;bottom:${P.b}px;${col}">${textBlock}<div style="width:100%;margin-top:${T ? 40 : 30}px">${bottomRow}</div></div>`;
    } else {
      body = `<div style="position:absolute;left:${P.x}px;right:${P.x}px;top:${P.t}px;${col}">${brandRow}${textBlock}</div>
        <div style="position:absolute;left:${P.x}px;right:${P.x}px;bottom:${P.b}px">${bottomRow}</div>`;
    }
    return root(d, w, h, `background:${bg};overflow:hidden`, `${picture}${productCircle}${arrowBit}${corner}${body}${frame}`);
  },
};

export const bofu: Template[] = [photoHero, overstock, apology, lockScreen, orderSummary, priceDrop, guarantee, stockBar, wanted, shipping, sponsored, bundles, yearMe, inbox];
