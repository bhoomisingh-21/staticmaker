// Ten more formats, each a different idea from everything else in the gallery:
// a flavour lineup, a mascot poster, the "one star" twist review, what's in the box, a lab report, FAQs,
// an iceberg, a horoscope, a pincode checker and a cut-out coupon.
import type { AdData } from "./types";
import { esc, fit, fitLine, lines, logo, mix, on, pair, product, square, stars, tall, tick } from "./kit";
import { F, T, botPad, tint, topPad } from "./boardkit";

const ms = (d: AdData, w: number, h: number, style: string, inner: string) => `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;position:relative;overflow:hidden;${style}">${inner}</div>`;
const inter = (wgt: number, px: number, lh = 1.25) => `font:${wgt} ${px}px/${lh} var(--f-inter,Inter),Inter,sans-serif`;
// Bold, happy colours for variant cards and poster backgrounds
const POP = ["#FF5A36", "#FFC53D", "#2EC4B6", "#7B61FF", "#FF7AB6", "#3DDC84"];

// ── TOFU ──────────────────────────────────────────────────────────────────────
const mascot = T({
  id: "mascot-poster", name: "Mascot poster", stage: "tofu", group: "native",
  why: "A big, slightly ridiculous character with a bold headline. The odd picture stops the thumb; the headline tells them if it's for them.",
  tip: "Pick an emoji that's a little ridiculous for your niche: a smiling pizza, a flexing broccoli, a dancing ghee jar.",
  fields: [F("kicker", "Small line on top"), F("headline", "Big headline"), F("mascot", "Mascot emoji", "text", "One big emoji"), F("sub", "Line under the mascot"), F("cta", "Button")],
  en: { kicker: "for people who hate dieting", headline: "THE 4PM CRAVING HACK", mascot: "🍫", sub: "Eat the chocolate. Get 25g protein. {product}.", cta: "Try it · {price}" },
  hl: { kicker: "diet se pareshaan logon ke liye", headline: "4 BAJE KI CRAVING KA HACK", sub: "Chocolate khao. 25g protein pao. {product}.", cta: "Try karo · {price}" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), bg = B.second, ink = on(bg);
    const M = sq ? 420 : tall(w, h) ? 640 : 560;
    const hero = `<div style="font-size:${M * 0.78}px;line-height:1;filter:drop-shadow(0 26px 0 rgba(0,0,0,.18));transform:rotate(-6deg)">${esc(t.mascot || "🤩")}</div>`;
    return ms(d, w, h, `background:${bg};padding:${topPad(w, h, 56)}px 60px ${botPad(w, h, 56)}px;display:flex;flex-direction:column;align-items:center;text-align:center;color:${ink}`, `
      <div style="position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 55%, ${mix(bg, "#ffffff", 0.25)} 0 10deg, transparent 10deg 20deg);opacity:.8"></div>
      <div style="position:relative;${inter(800, 30)};letter-spacing:.14em;text-transform:uppercase;opacity:.8">${esc(t.kicker)}</div>
      <div class="fd" style="position:relative;font-size:${fit(t.headline, sq ? 104 : 124, 18, 64)}px;line-height:.92;margin-top:14px;color:${B.ink === ink ? B.primary : ink};-webkit-text-stroke:3px ${ink};paint-order:stroke fill;text-shadow:6px 6px 0 ${ink}">${esc(t.headline)}</div>
      <div style="position:relative;flex:1;display:grid;place-items:center">${hero}</div>
      <div style="position:relative;${inter(800, fit(t.sub, sq ? 40 : 46, 44, 30))};max-width:900px">${esc(t.sub)}</div>
      <div class="row" style="position:relative;gap:22px;margin-top:22px">${product(d, { w: sq ? 120 : 150, h: sq ? 120 : 150, r: 999, bg: "#fff", style: `border:6px solid ${ink}` })}<span style="background:${ink};color:${bg};border-radius:999px;padding:22px 40px;${inter(900, 34)}">${esc(t.cta)} →</span></div>`);
  },
});

const horoscope = T({
  id: "horoscope", name: "Your daily horoscope", stage: "tofu", group: "notes",
  why: "Everyone reads their sign. A cheeky horoscope that 'predicts' your product makes people tag friends of every sign.",
  fields: [F("title", "Title"), F("signs", "Signs (emoji sign | prediction)", "list"), F("footer", "Bottom line")],
  en: { title: "Today's horoscope ✨", signs: "♈ Aries | Will start 3 projects. Will finish one cold brew.\n♋ Cancer | Needs a hug. Gets a {product} instead.\n♍ Virgo | Already restocked. Of course.\n♏ Scorpio | Says they don't need it. Orders two.", footer: "The stars say: {product} · {site}" },
  hl: { title: "Aaj ka rashifal ✨", signs: "♈ Mesh | 3 kaam shuru karenge. 1 cold brew khatam.\n♋ Kark | Hug chahiye. Milega {product}.\n♍ Kanya | Pehle se restock kar liya. Obviously.\n♏ Vrishchik | Bolenge zaroorat nahi. Order karenge do.", footer: "Sitare kehte hain: {product} · {site}" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), S = lines(t.signs).slice(0, sq ? 3 : 4).map(pair);
    const night = mix(B.ink, "#1B1040", 0.6);
    return ms(d, w, h, `background:radial-gradient(circle at 30% 10%, ${mix(night, "#6B4BD6", 0.5)}, ${night} 60%);padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;gap:${sq ? 18 : 26}px;color:#F4EEFF`, `
      <div style="position:absolute;inset:0;background-image:radial-gradient(#fff 1.5px,transparent 1.5px),radial-gradient(#fff 1px,transparent 1px);background-size:120px 120px,70px 70px;background-position:10px 20px,40px 60px;opacity:.35"></div>
      <div class="row" style="position:relative;justify-content:space-between">${logo(d, 36, "#F4EEFF")}<span style="font-size:60px">🔮</span></div>
      <div class="fs" style="position:relative;font-size:${fit(t.title, sq ? 76 : 90, 22, 54)}px;font-style:italic">${esc(t.title)}</div>
      <div style="position:relative;display:flex;flex-direction:column;gap:${sq ? 12 : 18}px;flex:1;justify-content:center">${S.map(([a, b]) => `
        <div style="border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.07);border-radius:24px;padding:${sq ? 18 : 24}px 28px">
          <div style="${inter(800, sq ? 30 : 34)};color:#FFD66B">${esc(a)}</div>
          <div style="${inter(500, fit(b, sq ? 32 : 36, 50, 26))};margin-top:4px">${esc(b)}</div></div>`).join("")}</div>
      <div class="row" style="position:relative;gap:22px;justify-content:space-between"><div class="fs" style="font-size:${fit(t.footer, 40, 40, 30)}px;font-style:italic">${esc(t.footer)}</div>${product(d, { w: sq ? 150 : 190, h: sq ? 150 : 190, r: 999, bg: "#fff", style: "box-shadow:0 0 0 8px rgba(255,214,107,.35)" })}</div>`);
  },
});

const iceberg = T({
  id: "iceberg", name: "The iceberg", stage: "tofu", group: "compare",
  why: "What you see above the water vs everything hidden below it. A simple picture that makes hidden problems (or hidden work) obvious.",
  fields: [F("headline", "Headline"), F("top", "Above the water"), F("below", "Hidden below (one per line)", "list"), F("answer", "Your answer")],
  en: { headline: "What's really in your 'healthy' ghee?", top: "\"Pure desi ghee\" on the label", below: "Palm oil blends\nVanaspati mixed in\nNo batch testing\nMilk from who-knows-where", answer: "{product}: just A2 milk, churned the slow way." },
  hl: { headline: "Aapke 'healthy' ghee mein asal mein kya hai?", top: "Label pe \"shuddh desi ghee\"", below: "Palm oil ka mix\nVanaspati milaya hua\nKoi batch test nahi\nDoodh pata nahi kahan se", answer: "{product}: sirf A2 doodh, dheere se bilona." },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), L = lines(t.below).slice(0, sq ? 3 : 4);
    const sea = sq ? 0.36 : 0.34;
    return ms(d, w, h, `background:linear-gradient(180deg,#EAF6FF 0%,#EAF6FF ${sea * 100}%,#1E5B8C ${sea * 100}%,#0A2440 100%);padding:${topPad(w, h, 56)}px 60px ${botPad(w, h, 56)}px;display:flex;flex-direction:column;align-items:center;text-align:center`, `
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style="position:absolute;left:12%;width:76%;top:${sea * 100 - 13}%;height:${(1 - sea) * 100 + 4}%"><path d="M500 0 L640 130 L560 130 Z" fill="#fff"/><path d="M380 130 L500 0 L640 130 L700 160 L300 160 Z" fill="#F5FBFF"/><path d="M300 160 L700 160 L900 520 L760 880 L500 990 L240 860 L90 500 Z" fill="rgba(190,225,250,.28)" stroke="rgba(255,255,255,.35)" stroke-width="4"/></svg>
      <div class="fd" style="position:relative;font-size:${fit(t.headline, sq ? 62 : 74, 34, 44)}px;color:#0A2440;max-width:940px">${esc(t.headline)}</div>
      <div style="position:relative;margin-top:${sq ? 18 : 30}px;background:#fff;border-radius:18px;padding:14px 24px;${inter(800, sq ? 28 : 32)};color:#0A2440;box-shadow:0 8px 20px rgba(10,36,64,.15)">${esc(t.top)}</div>
      <div style="position:relative;flex:1;display:flex;flex-direction:column;justify-content:center;gap:${sq ? 12 : 18}px;margin-top:${sq ? 56 : 120}px">${L.map((x, i) => `<div style="${inter(700, sq ? 30 : 36)};color:#fff;opacity:${1 - i * 0.12}">⚠ ${esc(x)}</div>`).join("")}</div>
      <div class="row" style="position:relative;gap:20px;background:#fff;border-radius:24px;padding:16px 26px 16px 16px;text-align:left">${product(d, { w: sq ? 120 : 150, h: sq ? 120 : 150, r: 18, bg: "#fff" })}<div style="${inter(800, fit(t.answer, 34, 46, 26))};color:${B.ink}">${esc(t.answer)}</div></div>`);
  },
});

// ── MOFU ──────────────────────────────────────────────────────────────────────
const lineup = T({
  id: "flavour-lineup", name: "Flavour & scent lineup", stage: "mofu", group: "compare",
  why: "Every variant side by side on a bold colour, with what each one tastes or smells like. People can't taste online, so the notes do the selling.",
  tip: "List your real bestsellers. The notes should be things people already know the taste or smell of.",
  fields: [F("headline", "Headline"), F("variants", "Variants (name | notes)", "list"), F("cta", "Bottom line")],
  en: { headline: "Pick your mood.", variants: "Sandalwood & Mogra | warm wood, white flowers, temple mornings\nMonsoon Petrichor | first rain on hot soil\nMidnight Oudh | smoky, rich, a little dangerous", cta: "{product} · from {price}" },
  hl: { headline: "Apna mood chuno.", variants: "Sandalwood & Mogra | garam chandan, safed phool, mandir ki subah\nMonsoon Petrichor | garam mitti pe pehli baarish\nMidnight Oudh | dhuandaar, gehra, thoda khatarnaak", cta: "{product} · {price} se" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), V = lines(t.variants).slice(0, sq ? 3 : 4).map(pair), n = V.length || 1;
    const bg = B.primary, ink = on(bg), side = sq || n <= 3;
    const card = (v: string[], i: number) => {
      const c = POP[(i + 2) % POP.length];
      return `<div style="flex:1;min-width:0;background:${tint(c, 0.15)};border-radius:28px;padding:${sq ? 16 : 22}px;display:flex;flex-direction:${side ? "column" : "row"};gap:${sq ? 12 : 18}px;align-items:${side ? "stretch" : "center"};box-shadow:0 8px 0 ${mix(c, "#000", 0.35)}">
        ${product(d, { w: side ? "100%" : 220, h: side ? (sq ? 240 : tall(w, h) ? 420 : 340) : 220, r: 20, bg: mix(c, "#ffffff", 0.55) })}
        <div style="color:${on(tint(c, 0.15))}"><div style="${inter(900, fitLine(v[0], side ? 280 : 620, sq ? 34 : 40, 0.55))};line-height:1.1">${esc(v[0])}</div><div style="${inter(500, sq ? 22 : 26, 1.35)};margin-top:6px;opacity:.9">${esc(v[1])}</div></div></div>`;
    };
    return ms(d, w, h, `background:${bg};padding:${topPad(w, h, 56)}px 50px ${botPad(w, h, 56)}px;display:flex;flex-direction:column;gap:${sq ? 22 : 34}px;color:${ink}`, `
      <div class="row" style="justify-content:space-between;align-items:flex-end;gap:20px"><div class="fd" style="font-size:${fit(t.headline, sq ? 92 : 110, 18, 60)}px">${esc(t.headline)}</div>${logo(d, 40, ink)}</div>
      <div style="flex:1;min-height:0;display:flex;flex-direction:${side ? "row" : "column"};gap:${sq ? 16 : 22}px">${V.map(card).join("")}</div>
      <div style="${inter(800, 34)};text-align:center">${esc(t.cta)} →</div>`);
  },
});

const oneStar = T({
  id: "one-star-twist", name: "The 1-star twist", stage: "mofu", group: "proof",
  why: "It looks like an angry 1-star review, then the complaint turns out to be praise. Reverse psychology: people read every word to find the catch.",
  tip: "Base it on what real customers say. Keep the 'complaint' clearly a joke.",
  fields: [F("title", "Review title"), F("review", "Review", "long"), F("name", "Reviewer"), F("note", "Your reply")],
  en: { title: "Do NOT buy this.", review: "I bought one bottle of {product} to try. Now I can't drink café coffee anymore, my office keeps stealing it from the fridge, and I've ordered 4 times this month. Thanks for nothing.", name: "Karan M. · ordered 4 times", note: "Sorry, Karan. Restocked your fridge? 😇" },
  hl: { title: "Ise bilkul mat khareedna.", review: "Ek bottle {product} try karne li thi. Ab café ki coffee pasand hi nahi aati, office wale fridge se chura lete hain, aur is mahine 4 baar order kar chuka hoon. Shukriya kuch nahi.", note: "Sorry Karan. Fridge restock kar dein? 😇" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h);
    return ms(d, w, h, `background:#F4F4F2;padding:${topPad(w, h, 60)}px 56px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;justify-content:center;gap:${sq ? 22 : 32}px`, `
      <div style="background:#fff;border-radius:28px;padding:${sq ? 36 : 46}px 42px;box-shadow:0 20px 50px -30px rgba(0,0,0,.3);display:flex;flex-direction:column;gap:${sq ? 14 : 20}px">
        <div class="row" style="gap:14px">${stars(1, sq ? 44 : 52, "#E5484D")}<span style="${inter(700, 26)};color:#999;margin-left:8px">1 out of 5</span></div>
        <div class="fd" style="font-size:${fit(t.title, sq ? 68 : 84, 22, 48)}px;color:#141414">${esc(t.title)}</div>
        <div class="fs" style="font-size:${fit(t.review, sq ? 36 : 42, 180, 28)}px;line-height:1.35;color:#222">“${esc(t.review)}”</div>
        <div style="${inter(600, 26)};color:#777">— ${esc(t.name)} · ✓ Verified purchase</div></div>
      <div class="row" style="gap:22px;align-items:center">
        ${product(d, { w: sq ? 200 : 260, h: sq ? 200 : 260, r: 24, bg: "#fff", shadow: true, style: "transform:rotate(-4deg)" })}
        <div style="flex:1;background:${B.primary};color:${on(B.primary)};border-radius:28px 28px 28px 6px;padding:24px 30px;${inter(700, fit(t.note, 36, 40, 28))}"><div style="${inter(800, 22)};opacity:.8;margin-bottom:6px">Reply from ${esc(B.name)}</div>${esc(t.note)}</div></div>`);
  },
});

const inBox = T({
  id: "whats-in-the-box", name: "What's in the box", stage: "mofu", group: "proof",
  why: "A neat flat-lay of everything you get, each piece labelled. It answers 'what exactly am I paying for?' before they ask.",
  fields: [F("headline", "Headline"), F("items", "Items in the box (emoji | label)", "list"), F("total", "Bottom line")],
  en: { headline: "Everything in your starter kit", items: "📦 | {product}\n🥄 | Measuring scoop\n🧴 | Shaker bottle\n📒 | 30-day plan card\n🎁 | Free sample sachet", total: "All of it for {price} · free delivery" },
  hl: { headline: "Aapki starter kit mein sab kuch", items: "📦 | {product}\n🥄 | Naapne ka scoop\n🧴 | Shaker bottle\n📒 | 30 din ka plan card\n🎁 | Free sample sachet", total: "Sab kuch sirf {price} mein · free delivery" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), I = lines(t.items).slice(0, 6).map(pair);
    const paper = tint(B.second, 0.6), rest = I.slice(1);
    return ms(d, w, h, `background:${paper};padding:${topPad(w, h, 56)}px 56px ${botPad(w, h, 56)}px;display:flex;flex-direction:column;gap:${sq ? 20 : 30}px;background-image:linear-gradient(${mix(paper, "#000", 0.05)} 2px,transparent 2px),linear-gradient(90deg,${mix(paper, "#000", 0.05)} 2px,transparent 2px);background-size:60px 60px`, `
      <div class="row" style="justify-content:space-between;gap:20px"><div class="fd" style="font-size:${fit(t.headline, sq ? 62 : 76, 28, 44)}px;color:${B.ink}">${esc(t.headline)}</div>${logo(d, 36)}</div>
      <div style="flex:1;min-height:0;display:grid;grid-template-columns:${sq ? "1.2fr 1fr" : "1fr 1fr"};${sq ? "" : "grid-template-rows:1.4fr 1fr 1fr;"}gap:18px">
        <div style="${sq ? "grid-row:span 3" : "grid-column:span 2"};background:#fff;border-radius:26px;padding:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;box-shadow:0 14px 30px -20px rgba(0,0,0,.3)">
          ${product(d, { w: "100%", h: sq ? 360 : tall(w, h) ? 520 : 380, r: 18, bg: "#fff" })}
          <div style="${inter(800, 30)};color:${B.ink}">${esc(I[0]?.[1] || d.product.name)}</div></div>
        ${rest.slice(0, sq ? 3 : 4).map(([e, l], i) => `<div style="background:#fff;border-radius:22px;padding:16px 20px;display:flex;align-items:center;gap:16px;transform:rotate(${i % 2 ? 1.2 : -1.2}deg);box-shadow:0 10px 24px -18px rgba(0,0,0,.35)"><span style="font-size:${sq ? 52 : 64}px">${esc(e)}</span><span style="${inter(700, sq ? 26 : 30)};color:${B.ink}">${esc(l)}</span></div>`).join("")}
      </div>
      <div style="background:${B.ink};color:${on(B.ink)};border-radius:999px;padding:22px 34px;text-align:center;${inter(800, fit(t.total, 34, 40, 26))}">${esc(t.total)}</div>`);
  },
});

const lab = T({
  id: "lab-report", name: "Lab test report", stage: "mofu", group: "proof",
  why: "A real-looking test report with PASS stamps. For anything people worry is fake or impure, a certificate is more convincing than any headline.",
  tip: "Only use results from a real lab test, and name the real lab.",
  fields: [F("lab", "Lab name"), F("title", "Report title"), F("rows", "Tests (test | result)", "list"), F("note", "Bottom note")],
  en: { lab: "[Your testing lab name]", title: "Test report: {product}", rows: "Purity (milk fat) | PASS\nPalm oil / vanaspati | Not detected\nAdded colour | Not detected\nPesticide residue | Within limits", note: "Every batch tested. Scan the QR on the jar to see yours." },
  hl: { title: "Test report: {product}", rows: "Shuddhta (milk fat) | PASS\nPalm oil / vanaspati | Nahi mila\nAdded colour | Nahi mila\nPesticide | Seema ke andar", note: "Har batch test hota hai. Jar ka QR scan karke dekho." },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), R = lines(t.rows).slice(0, sq ? 4 : 5).map(pair);
    return ms(d, w, h, `background:${mix(B.primary, "#0B1B2B", 0.7)};padding:${topPad(w, h, 56)}px 56px ${botPad(w, h, 56)}px;display:flex;align-items:center;justify-content:center`, `
      <div style="position:relative;width:100%;height:100%;background:#FCFCF8;border-radius:10px;padding:${sq ? 40 : 54}px 46px;display:flex;flex-direction:column;gap:${sq ? 16 : 24}px;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);transform:rotate(-1deg)">
        <div class="row" style="justify-content:space-between;border-bottom:4px double #222;padding-bottom:16px"><div><div class="fc" style="font-size:24px;font-weight:700;letter-spacing:.08em;color:#333">CERTIFICATE OF ANALYSIS</div><div style="${inter(600, 24)};color:#666;margin-top:4px">${esc(t.lab)}</div></div><div class="fc" style="font-size:22px;color:#666;text-align:right">Batch #A2-1124<br>Sample: 500 ml</div></div>
        <div class="fs" style="font-size:${fit(t.title, sq ? 52 : 62, 30, 38)}px;font-weight:700;color:#111">${esc(t.title)}</div>
        <div style="border:2px solid #222">${R.map(([a, b], i) => `<div class="row" style="justify-content:space-between;padding:${sq ? 14 : 20}px 22px;${i ? "border-top:2px solid #ddd;" : ""}${inter(600, sq ? 28 : 32)};color:#222"><span>${esc(a)}</span><b class="fc" style="color:#13804B">${esc(b)}</b></div>`).join("")}</div>
        <div style="${inter(500, sq ? 24 : 28, 1.4)};color:#444">${esc(t.note)}</div>
        <div class="row" style="margin-top:auto;justify-content:space-between;align-items:flex-end">${product(d, { w: sq ? 170 : 220, h: sq ? 170 : 220, r: 14, bg: "#fff", style: "border:2px solid #eee" })}
          <div style="width:${sq ? 190 : 230}px;height:${sq ? 190 : 230}px;border-radius:50%;border:8px double #13804B;color:#13804B;display:grid;place-items:center;text-align:center;transform:rotate(-14deg);${inter(900, sq ? 38 : 46, 1)};opacity:.9">PASSED<br><span style="font-size:${sq ? 18 : 22}px;letter-spacing:.1em">ALL TESTS</span></div></div>
      </div>`);
  },
});

const faq = T({
  id: "faq-objections", name: "Your questions, answered", stage: "mofu", group: "notes",
  why: "The 3 questions everyone asks before buying, answered in plain words. It removes the doubts that stop people at checkout.",
  tip: "Use the questions you really get in DMs and comments.",
  fields: [F("headline", "Headline"), F("qa", "Questions (question | answer)", "list"), F("cta", "Button")],
  en: { headline: "You asked. We answered.", qa: "Does it smell like onion? | A little, for 10 minutes. It washes off in one shampoo.\nWill it make my hair greasy? | No. It's light and soaks in within an hour.\nWhen will I see results? | Less hair fall in 3–4 weeks of using it twice a week.", cta: "Try {product} · {price}" },
  hl: { headline: "Aapne poocha. Humne bataya.", qa: "Kya pyaaz ki smell aati hai? | Thodi, 10 minute. Ek shampoo mein chali jaati hai.\nBaal chipchipe honge? | Nahi. Halka hai, ghante mein absorb ho jaata hai.\nResult kab dikhega? | Hafte mein do baar lagao, 3–4 hafte mein kam baal girenge.", cta: "{product} try karo · {price}" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), Q = lines(t.qa).slice(0, sq ? 3 : 4).map(pair);
    return ms(d, w, h, `background:${B.paper};padding:${topPad(w, h, 56)}px 56px ${botPad(w, h, 56)}px;display:flex;flex-direction:column;gap:${sq ? 18 : 26}px`, `
      <div class="row" style="justify-content:space-between;gap:20px"><div class="fd" style="font-size:${fit(t.headline, sq ? 70 : 84, 24, 48)}px;color:${B.ink}">${esc(t.headline)}</div>${product(d, { w: sq ? 150 : 190, h: sq ? 150 : 190, r: 24, bg: "#fff", shadow: true })}</div>
      <div style="flex:1;min-height:0;display:flex;flex-direction:column;gap:${sq ? 14 : 20}px;justify-content:center">${Q.map(([q, a]) => `
        <div style="display:flex;flex-direction:column;gap:10px">
          <div style="align-self:flex-start;max-width:85%;background:#fff;border:2px solid ${tint(B.ink, 0.8)};border-radius:24px 24px 24px 6px;padding:14px 22px;${inter(700, fit(q, sq ? 28 : 32, 40, 24))};color:${B.ink}">${esc(q)}</div>
          <div style="align-self:flex-end;max-width:85%;background:${B.primary};color:${on(B.primary)};border-radius:24px 24px 6px 24px;padding:14px 22px;${inter(500, fit(a, sq ? 28 : 32, 60, 24), 1.35)}">${esc(a)}</div></div>`).join("")}</div>
      <div class="row" style="justify-content:space-between;gap:20px">${logo(d, 36)}<span style="background:${B.ink};color:${on(B.ink)};border-radius:999px;padding:20px 34px;${inter(800, 30)}">${esc(t.cta)} →</span></div>`);
  },
});

// ── BOFU ──────────────────────────────────────────────────────────────────────
const pincode = T({
  id: "pincode-check", name: "Pincode checker", stage: "bofu", group: "native",
  why: "The 'check delivery' box from every Indian store, already filled with a green tick. It answers 'will it reach me, and when?' right away.",
  fields: [F("headline", "Headline"), F("pin", "Pincode shown"), F("result", "Delivery result"), F("perks", "Perks", "list"), F("cta", "Button")],
  en: { headline: "Yes, we deliver to you.", pin: "400053", result: "Delivery by Friday · Free", perks: "Cash on delivery available\nEasy 7-day returns\n19,000+ pincodes across India", cta: "Order {product} · {price}" },
  hl: { headline: "Haan, aap tak delivery hoti hai.", result: "Shukravaar tak delivery · Free", perks: "Cash on delivery available\n7 din mein aasaan return\nPure India mein 19,000+ pincode", cta: "{product} order karo · {price}" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), P = lines(t.perks).slice(0, 3);
    return ms(d, w, h, `background:${tint(B.primary, 0.88)};padding:${topPad(w, h, 60)}px 56px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;gap:${sq ? 22 : 32}px`, `
      <div class="fd" style="font-size:${fit(t.headline, sq ? 76 : 92, 24, 52)}px;color:${B.ink}">${esc(t.headline)}</div>
      <div style="background:#fff;border-radius:28px;padding:${sq ? 30 : 40}px 36px;box-shadow:0 24px 50px -30px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:${sq ? 16 : 24}px">
        <div class="row" style="gap:22px">${product(d, { w: sq ? 150 : 190, h: sq ? 150 : 190, r: 20, bg: "#fff", style: "border:2px solid #eee" })}<div><div style="${inter(700, sq ? 32 : 36)};color:#111">${esc(d.product.name)}</div><div style="${inter(800, 34)};color:#111;margin-top:6px">${esc(d.t.cta.match(/₹[\d,]+/)?.[0] || "")}</div></div></div>
        <div style="${inter(700, 24)};color:#666;letter-spacing:.06em">📍 CHECK DELIVERY</div>
        <div class="row" style="border:3px solid #111;border-radius:16px;overflow:hidden"><span class="fc" style="flex:1;padding:18px 24px;font-size:40px;font-weight:700;letter-spacing:.2em;color:#111">${esc(t.pin)}</span><span style="background:#111;color:#fff;padding:22px 30px;${inter(800, 28)}">CHECK</span></div>
        <div class="row" style="gap:14px;background:#E8F7EE;border-radius:16px;padding:18px 22px;${inter(800, sq ? 30 : 34)};color:#13804B">${tick("#13804B", 40)}${esc(t.result)}</div>
        <div style="display:flex;flex-direction:column;gap:10px">${P.map((x) => `<div class="row" style="gap:12px;${inter(600, sq ? 26 : 30)};color:#333">${tick(B.primary, 30)}${esc(x)}</div>`).join("")}</div></div>
      <div style="margin-top:auto;background:${B.primary};color:${on(B.primary)};border-radius:999px;padding:${sq ? 24 : 30}px;text-align:center;${inter(800, 34)}">${esc(t.cta)} →</div>`);
  },
});

const coupon = T({
  id: "coupon-cutout", name: "Cut-out coupon", stage: "bofu", group: "offer",
  why: "A paper coupon with a dotted cut line and scissors. It feels like something you'd keep, and makes the code impossible to miss.",
  fields: [F("top", "Top line"), F("offer", "The offer"), F("code", "Code"), F("terms", "Small print")],
  en: { top: "A little gift, just for you", offer: "{off}% OFF", code: "GIFT{off}", terms: "On {product} and everything else · till Sunday · {site}" },
  hl: { top: "Sirf aapke liye ek chhota sa gift", terms: "{product} aur baaki sab pe · Ravivaar tak · {site}" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), bg = B.second, ink = B.ink;
    return ms(d, w, h, `background:${bg};padding:${topPad(w, h, 70)}px 64px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:center;gap:${sq ? 26 : 40}px`, `
      <div class="fh" style="font-size:${sq ? 58 : 68}px;color:${on(bg)};text-align:center;transform:rotate(-2deg)">${esc(t.top)}</div>
      <div style="position:relative;border:6px dashed ${on(bg)};border-radius:36px;padding:16px;transform:rotate(-1.5deg)">
        <span style="position:absolute;left:-34px;top:${sq ? 40 : 60}px;font-size:60px;transform:rotate(-90deg)">✂️</span>
        <div style="background:#FFFDF5;border-radius:26px;display:flex;${sq ? "" : "flex-direction:column;"}overflow:hidden">
          <div style="flex:1.3;padding:${sq ? 34 : 46}px 40px;display:flex;flex-direction:column;justify-content:center;gap:10px">
            ${logo(d, 38)}
            <div class="fd" style="font-size:${fitLine(t.offer, sq ? 520 : 820, sq ? 150 : 190, 0.62)}px;line-height:.9;color:${B.primary}">${esc(t.offer)}</div>
            <div style="${inter(600, sq ? 24 : 28, 1.35)};color:#555">${esc(t.terms)}</div></div>
          <div style="flex:1;${sq ? "border-left" : "border-top"}:5px dashed #D8D1BE;padding:${sq ? 28 : 36}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:${tint(B.primary, 0.9)}">
            ${product(d, { w: sq ? 220 : 300, h: sq ? 220 : 300, r: 22, bg: "#fff" })}
            <div style="${inter(700, 22)};color:#777;letter-spacing:.14em">USE CODE</div>
            <div class="fc" style="font-size:${fitLine(t.code, sq ? 300 : 600, 54, 0.62)}px;font-weight:700;color:${ink};border:3px solid ${ink};border-radius:12px;padding:8px 18px;letter-spacing:.08em">${esc(t.code)}</div></div></div></div>`);
  },
});

export const extraTofu = [mascot, horoscope, iceberg];
export const extraMofu = [lineup, oneStar, inBox, lab, faq];
export const extraBofu = [pincode, coupon];
