// New formats that none of the others cover: Indian everyday screens (UPI, delivery, cricket, wedding card)
// and the content formats that sell services and plans (meal plans, coach notes, invites, LinkedIn, recipes).
import type { AdData, Template } from "./types";
import { avatar, esc, fit, fitLine, lines, logo, mix, on, pair, product, square, tall, tick } from "./kit";
import { F, T, botPad, tint, topPad } from "./boardkit";

const ms = (d: AdData, w: number, h: number, style: string, inner: string) => `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;${style}">${inner}</div>`;
const inter = (wgt: number, px: number, lh = 1.25) => `font:${wgt} ${px}px/${lh} var(--f-inter,Inter),Inter,sans-serif`;
const code = (name: string) => String(Math.abs([...name].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % 900000 + 100000);

// ── TOFU ──────────────────────────────────────────────────────────────────────
const wrapped = T({
  id: "wrapped", name: "Year-in-review card", stage: "tofu", group: "native",
  why: "Looks like the 'Wrapped' cards everyone shares in December. Big, proud numbers make your product feel like a habit.",
  tip: "Use numbers that are true for a real customer, or make it clearly playful.",
  fields: [F("title", "Title"), F("stats", "Stats (number | label)", "list"), F("footer", "Bottom line")],
  en: { title: "Your 2026 with {product}", stats: "182 | shakes made\n46 | gym days in a row\nChocolate | your top flavour", footer: "Here's to 2027. Restock at {site}" },
  hl: { title: "Aapka 2026, {product} ke saath", stats: "182 | shakes banaye\n46 | din lagatar gym\nChocolate | favourite flavour", footer: "2027 ke liye restock karo: {site}" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), S = lines(t.stats).slice(0, sq ? 3 : 4).map(pair);
    const bg = `linear-gradient(155deg, ${B.primary} 0%, ${mix(B.primary, "#000000", 0.45)} 55%, ${mix(B.second, B.primary, 0.3)} 100%)`;
    const ink = on(B.primary);
    return ms(d, w, h, `background:${bg};padding:${topPad(w, h, 64)}px 64px ${botPad(w, h, 64)}px;display:flex;flex-direction:column;gap:${sq ? 22 : 34}px;color:${ink};position:relative;overflow:hidden`, `
      <div style="position:absolute;right:-180px;top:-120px;width:620px;height:620px;border-radius:50%;background:${B.second};opacity:.35"></div>
      <div style="position:absolute;left:-160px;bottom:-200px;width:520px;height:520px;border-radius:50%;border:60px solid ${mix(B.second, "#ffffff", 0.3)};opacity:.25"></div>
      <div class="row" style="justify-content:space-between;position:relative">${logo(d, 40, ink)}<span style="${inter(800, 26)};letter-spacing:.2em;opacity:.8">WRAPPED</span></div>
      <div class="fd" style="position:relative;font-size:${fit(t.title, sq ? 78 : 92, 22, 54)}px">${esc(t.title)}</div>
      <div style="position:relative;display:flex;flex-direction:column;gap:${sq ? 14 : 22}px;flex:1;justify-content:center">${S.map(([n, l], i) => `
        <div style="background:rgba(255,255,255,.12);border-radius:28px;padding:${sq ? 20 : 28}px 34px;transform:rotate(${i % 2 ? 1.2 : -1.2}deg)">
          <div class="fd" style="font-size:${fitLine(n, 760, sq ? 92 : 120, 0.62)}px;color:${B.second}">${esc(n)}</div>
          <div style="${inter(700, sq ? 30 : 36)};opacity:.9;margin-top:4px">${esc(l)}</div></div>`).join("")}</div>
      <div class="row" style="position:relative;justify-content:space-between;gap:24px">
        <div style="${inter(700, 30)};max-width:62%">${esc(t.footer)}</div>
        ${product(d, { w: sq ? 170 : 210, h: sq ? 170 : 210, r: 26, bg: "#fff" })}</div>`);
  },
});

const weather = T({
  id: "weather-forecast", name: "Weather app forecast", stage: "tofu", group: "native",
  why: "A weather app that 'forecasts' your buyer's day. Familiar screen, unexpected words: people stop to read it.",
  fields: [F("city", "Place"), F("big", "Big number"), F("line", "Forecast line"), F("hours", "Hourly (time | emoji | text)", "list")],
  en: { city: "Your desk, 4 PM", big: "100%", line: "chance of a sugar crash. Unless there's a {product} nearby.", hours: "2 PM | ☀️ | Focused\n3 PM | 🌤️ | Yawning\n4 PM | ⛈️ | Crash\n4:05 | 🌈 | {product}" },
  hl: { city: "Aapki desk, 4 baje", big: "100%", line: "chance hai sugar crash ka. Jab tak paas mein {product} na ho.", hours: "2 PM | ☀️ | Focused\n3 PM | 🌤️ | Ubaasi\n4 PM | ⛈️ | Crash\n4:05 | 🌈 | {product}" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), H = lines(t.hours).slice(0, 4).map((l) => l.split("|").map((x) => x.trim()));
    return ms(d, w, h, `background:linear-gradient(180deg,#4F8EDB 0%,#7FB3EE 55%,#B9D7F7 100%);padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;color:#fff;gap:${sq ? 16 : 26}px`, `
      <div style="text-align:center"><div style="${inter(600, 40)}">${esc(t.city)}</div>
        <div style="${inter(200, sq ? 200 : 260, 1)};letter-spacing:-.04em">${esc(t.big)}</div>
        <div style="${inter(600, fit(t.line, 40, 50, 30), 1.3)};max-width:860px;margin:0 auto">${esc(t.line)}</div></div>
      <div style="background:rgba(255,255,255,.22);backdrop-filter:blur(10px);border-radius:32px;padding:26px 24px;display:grid;grid-template-columns:repeat(${H.length},1fr);gap:10px;text-align:center">${H.map(([a, e, x]) => `
        <div><div style="${inter(600, 26)};opacity:.9">${esc(a)}</div><div style="font-size:${sq ? 56 : 66}px;margin:10px 0">${esc(e || "")}</div><div style="${inter(700, 24)}">${esc(x || "")}</div></div>`).join("")}</div>
      <div style="flex:1;display:grid;place-items:center">${product(d, { w: sq ? 260 : 420, h: sq ? 260 : 420, r: 32, bg: "#fff", shadow: true })}</div>
      <div class="row" style="justify-content:center">${logo(d, 40, "#fff")}</div>`);
  },
});

const dating = T({
  id: "dating-profile", name: "Dating profile", stage: "tofu", group: "native",
  why: "Your product as a dating-app profile with prompts. Funny, personal, and every prompt sells a benefit.",
  fields: [F("name", "Name line"), F("prompts", "Prompts (question | answer)", "list")],
  en: { name: "{product}, 1", prompts: "My love language is | 25g of protein, no bloating\nWe'll get along if | you hate chalky shakes\nDealbreaker | added sugar" },
  hl: { prompts: "Meri love language hai | 25g protein, bina bloating\nHum jamenge agar | aapko chalky shake pasand nahi\nDealbreaker | added sugar" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), Pm = lines(t.prompts).slice(0, sq ? 2 : 3).map(pair);
    return ms(d, w, h, `background:#F4F1EE;padding:${topPad(w, h, 50)}px 56px ${botPad(w, h, 50)}px;display:flex;flex-direction:column;gap:${sq ? 16 : 24}px`, `
      <div class="row" style="justify-content:space-between;${inter(800, 34)};color:#111"><span>${esc(t.name)}</span><span style="${inter(600, 26)};color:#777">✓ verified</span></div>
      <div style="position:relative;flex:${sq ? "0 0 380px" : "1"};border-radius:28px;overflow:hidden;background:${tint(B.second, 0.4)}">${product(d, { w: "100%", h: "100%", r: 0, bg: tint(B.second, 0.4) })}</div>
      ${Pm.map(([q, a]) => `<div style="background:#fff;border-radius:24px;padding:${sq ? 20 : 26}px 30px;box-shadow:0 2px 0 rgba(0,0,0,.04)"><div style="${inter(600, 26)};color:#666">${esc(q)}</div><div class="fs" style="font-size:${fit(a, sq ? 44 : 52, 34, 34)}px;color:#111;margin-top:6px;line-height:1.15">${esc(a)}</div></div>`).join("")}
      <div class="row" style="justify-content:center;gap:60px">
        <span style="width:110px;height:110px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:52px;color:#999;box-shadow:0 10px 24px rgba(0,0,0,.12)">✕</span>
        <span style="width:110px;height:110px;border-radius:50%;background:${B.primary};display:grid;place-items:center;font-size:54px;color:${on(B.primary)};box-shadow:0 10px 24px rgba(0,0,0,.18)">♥</span></div>`);
  },
});

const scorecard = T({
  id: "cricket-scorecard", name: "Cricket scorecard", stage: "tofu", group: "compare",
  why: "Every Indian reads a scorecard in a second. Turn your benefits into runs and the result into a win.",
  fields: [F("match", "Match title"), F("rows", "Rows (batter | runs)", "list"), F("result", "Result line")],
  en: { match: "{product} vs Your usual breakfast", rows: "Protein | 25 (1 scoop)\nAdded sugar | 0*\nTaste | 100 not out\nPrep time | 30 sec", result: "{product} won by 23 grams of protein" },
  hl: { match: "{product} vs Aapka roz ka nashta", rows: "Protein | 25 (1 scoop)\nAdded sugar | 0*\nTaste | 100 not out\nTaiyaar | 30 sec", result: "{product} 23 gram protein se jeeta" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), R = lines(t.rows).slice(0, sq ? 4 : 5).map(pair);
    return ms(d, w, h, `background:#0F3D2E;padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;gap:${sq ? 20 : 30}px;color:#fff`, `
      <div class="row" style="justify-content:space-between"><span style="${inter(800, 26)};letter-spacing:.18em;color:#9FE3B8">● LIVE · FINAL</span>${logo(d, 36, "#fff")}</div>
      <div class="fd" style="font-size:${fit(t.match, sq ? 64 : 76, 30, 46)}px">${esc(t.match)}</div>
      <div style="background:#F7F3E8;color:#111;border-radius:22px;overflow:hidden">
        <div class="row" style="justify-content:space-between;background:#E6DFC9;padding:18px 30px;${inter(800, 24)};letter-spacing:.12em"><span>BATTING</span><span>R</span></div>
        ${R.map(([a, b], i) => `<div class="row" style="justify-content:space-between;padding:${sq ? 18 : 24}px 30px;border-top:2px solid #E6DFC9;${inter(i === 0 ? 800 : 600, sq ? 36 : 42)}"><span>${esc(a)}</span><span class="fc" style="font-weight:700">${esc(b)}</span></div>`).join("")}</div>
      <div class="row" style="gap:28px;flex:1;align-items:center">
        ${product(d, { w: sq ? 200 : 280, h: sq ? 200 : 280, r: 24, bg: "#fff" })}
        <div style="background:${B.second};color:${on(B.second)};border-radius:20px;padding:24px 28px;${inter(800, fit(t.result, 40, 40, 30))}">🏆 ${esc(t.result)}</div></div>`);
  },
});

const recipe = T({
  id: "recipe-card", name: "Recipe card", stage: "tofu", group: "notes",
  why: "A quick recipe people save for later. Your product is an ingredient, not an ad, so it gets shared.",
  fields: [F("title", "Recipe name"), F("time", "Time / serves"), F("ingredients", "Ingredients", "list"), F("steps", "Steps", "list")],
  en: { title: "60-second café cold coffee", time: "1 min · serves 1", ingredients: "1 bottle {product}\nIce, lots of it\nSplash of milk\n1 tsp jaggery (optional)", steps: "Fill a glass with ice\nPour in {product}\nTop with milk, stir, sip" },
  hl: { title: "60 second café jaisi cold coffee", time: "1 min · 1 glass", ingredients: "1 bottle {product}\nBahut saara ice\nThoda doodh\n1 chammach gud (optional)", steps: "Glass mein ice bharo\n{product} daalo\nDoodh daalo, hilao, piyo" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), I = lines(t.ingredients).slice(0, 5), S = lines(t.steps).slice(0, sq ? 3 : 4);
    return ms(d, w, h, `background:${tint(B.second, 0.55)};padding:${topPad(w, h, 56)}px 56px ${botPad(w, h, 56)}px;display:flex;align-items:center;justify-content:center`, `
      <div style="width:100%;height:100%;background:#FFFDF7;border-radius:30px;box-shadow:0 30px 60px -30px rgba(0,0,0,.35);padding:${sq ? 44 : 56}px 50px;display:flex;flex-direction:column;gap:${sq ? 18 : 26}px;background-image:repeating-linear-gradient(#FFFDF7 0 58px,#EFE8DA 58px 60px)">
        <div class="row" style="justify-content:space-between"><span style="${inter(800, 24)};letter-spacing:.18em;color:${B.primary}">RECIPE</span><span style="${inter(600, 26)};color:#777">⏱ ${esc(t.time)}</span></div>
        <div class="fs" style="font-size:${fit(t.title, sq ? 72 : 84, 26, 50)}px;line-height:1.02;color:#1b1b1b">${esc(t.title)}</div>
        <div class="row" style="gap:30px;align-items:flex-start">
          <div style="flex:1"><div style="${inter(800, 26)};color:#888;margin-bottom:10px">YOU NEED</div>${I.map((x) => `<div class="fh" style="font-size:${sq ? 40 : 46}px;color:#222">• ${esc(x)}</div>`).join("")}</div>
          ${product(d, { w: sq ? 230 : 280, h: sq ? 230 : 280, r: 24, bg: "#fff", shadow: true, style: "transform:rotate(4deg)" })}</div>
        <div style="margin-top:auto"><div style="${inter(800, 26)};color:#888;margin-bottom:10px">METHOD</div>${S.map((x, i) => `<div class="row" style="gap:16px;margin-bottom:10px;align-items:flex-start"><span style="flex:none;width:52px;height:52px;border-radius:50%;background:${B.primary};color:${on(B.primary)};display:grid;place-items:center;${inter(800, 26)}">${i + 1}</span><span style="${inter(600, sq ? 32 : 36)};color:#222;padding-top:6px">${esc(x)}</span></div>`).join("")}</div>
      </div>`);
  },
});

const linkedin = T({
  id: "linkedin-post", name: "LinkedIn founder post", stage: "tofu", group: "native",
  why: "Looks like a founder's post on LinkedIn. Perfect for services, coaching and B2B: honest, story-first, credible.",
  tip: "Use the founder's real name and story.",
  fields: [F("name", "Name"), F("role", "Headline under the name"), F("text", "Post", "long"), F("reactions", "Reactions line")],
  en: { name: "Riya Kapoor", role: "Founder, {brand} · Nutritionist", text: "I've coached 300+ Indians on weight loss.\n\nThe ones who succeed don't eat less. They eat on a plan they can actually follow at a family dinner.\n\nSo we built {product}: dal, roti and all.", reactions: "👍❤️👏 1,284 · 213 comments" },
  hl: { text: "Maine 300+ logon ko weight loss mein coach kiya hai.\n\nJo jeette hain, woh kam nahi khaate. Woh aisa plan follow karte hain jo family dinner pe bhi chal jaaye.\n\nIsliye humne {product} banaya: dal, roti sab ke saath." },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h);
    return ms(d, w, h, `background:#F3F2EF;padding:${topPad(w, h, 48)}px 44px ${botPad(w, h, 48)}px;display:flex;align-items:center`, `
      <div style="width:100%;background:#fff;border-radius:18px;border:1px solid #E0DFDC;padding:${sq ? 34 : 44}px 40px;display:flex;flex-direction:column;gap:${sq ? 18 : 26}px">
        <div class="row" style="gap:20px">${avatar(t.name, 96, B.primary)}<div><div style="${inter(700, 34)};color:#191919">${esc(t.name)} <span style="font-weight:500;color:#666">· 1st</span></div><div style="${inter(500, 26)};color:#666">${esc(t.role)}</div><div style="${inter(500, 22)};color:#888">2d · 🌐</div></div></div>
        <div style="${inter(500, fit(t.text, sq ? 32 : 36, 220, 26), 1.45)};color:#191919;white-space:pre-line">${esc(t.text)}</div>
        <div style="border-radius:10px;overflow:hidden;background:${tint(B.second, 0.5)};height:${sq ? 280 : tall(w, h) ? 560 : 420}px">${product(d, { w: "100%", h: "100%", r: 0, bg: tint(B.second, 0.5) })}</div>
        <div style="${inter(500, 24)};color:#666">${esc(t.reactions)}</div>
        <div class="row" style="justify-content:space-around;border-top:1px solid #E0DFDC;padding-top:18px;${inter(600, 26)};color:#666"><span>👍 Like</span><span>💬 Comment</span><span>🔁 Repost</span><span>➤ Send</span></div>
      </div>`);
  },
});

const quiz = T({
  id: "quiz-card", name: "Which one are you?", stage: "tofu", group: "notes",
  why: "A quick 'which one are you' quiz. People comment their letter, which pushes the ad to more people.",
  fields: [F("question", "Question"), F("options", "Options (emoji | text)", "list"), F("footer", "Bottom line")],
  en: { question: "Which ghee person are you?", options: "🫓 | A spoon on every roti\n🍚 | Only on dal-chawal\n🥄 | Straight from the jar at midnight", footer: "Comment your letter 👇 Everyone gets {product}." },
  hl: { question: "Aap kaun se ghee wale ho?", options: "🫓 | Har roti pe ek chammach\n🍚 | Sirf dal-chawal pe\n🥄 | Aadhi raat jar se seedha", footer: "Apna letter comment karo 👇" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), O = lines(t.options).slice(0, 4).map(pair), L = "ABCD";
    return ms(d, w, h, `background:${B.primary};padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;gap:${sq ? 20 : 30}px;color:${on(B.primary)}`, `
      <div class="row" style="justify-content:space-between">${logo(d, 38, on(B.primary))}<span style="${inter(800, 24)};letter-spacing:.16em;opacity:.8">QUICK QUIZ</span></div>
      <div class="fd" style="font-size:${fit(t.question, sq ? 84 : 100, 24, 56)}px">${esc(t.question)}</div>
      <div style="display:flex;flex-direction:column;gap:${sq ? 14 : 20}px;flex:1;justify-content:center">${O.map(([e, x], i) => `
        <div class="row" style="gap:22px;background:#fff;color:#111;border-radius:26px;padding:${sq ? 20 : 28}px 28px;box-shadow:6px 6px 0 ${mix(B.primary, "#000", 0.4)}">
          <span style="flex:none;width:70px;height:70px;border-radius:18px;background:${B.second};color:${on(B.second)};display:grid;place-items:center;${inter(900, 36)}">${L[i]}</span>
          <span style="font-size:48px">${esc(e)}</span><span style="${inter(700, fit(x, sq ? 36 : 40, 34, 28))}">${esc(x || "")}</span></div>`).join("")}</div>
      <div class="row" style="justify-content:space-between;gap:20px"><div style="${inter(700, 32)}">${esc(t.footer)}</div>${product(d, { w: sq ? 150 : 200, h: sq ? 150 : 200, r: 22, bg: "#fff" })}</div>`);
  },
});

// ── MOFU ──────────────────────────────────────────────────────────────────────
const nutrition = T({
  id: "nutrition-label", name: "Nutrition facts label", stage: "mofu", group: "proof",
  why: "The black-and-white nutrition label people trust, used to show what's in (and what's not in) your product.",
  tip: "Only list numbers that are on your real label.",
  fields: [F("title", "Title"), F("serving", "Serving line"), F("rows", "Rows (nutrient | amount)", "list"), F("footnote", "Footnote")],
  en: { title: "Nutrition Facts", serving: "Serving size: 1 scoop of {product} (33 g)", rows: "Protein | 25 g\nBCAAs | 5.5 g\nAdded sugar | 0 g\nChalky aftertaste | 0 g\nExcuses to skip | 0", footnote: "Values from our label. Mixes in 30 seconds with water or milk." },
  hl: { serving: "1 scoop {product} (33 g)", rows: "Protein | 25 g\nBCAAs | 5.5 g\nAdded sugar | 0 g\nChalky taste | 0 g\nBahaane | 0", footnote: "Values label se. 30 second mein ghul jaata hai." },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), R = lines(t.rows).slice(0, sq ? 5 : 6).map(pair);
    const label = `<div style="background:#fff;color:#000;border:4px solid #000;padding:22px 28px;width:${sq ? 560 : 820}px;${inter(500, 26)}">
      <div style="font:900 ${sq ? 64 : 84}px/1 'Arial Black',Arial,sans-serif;letter-spacing:-.02em">${esc(t.title)}</div>
      <div style="border-bottom:${sq ? 14 : 18}px solid #000;padding:10px 0 12px;${inter(600, sq ? 22 : 28)}">${esc(t.serving)}</div>
      ${R.map(([a, b], i) => `<div class="row" style="justify-content:space-between;border-bottom:${i === R.length - 1 ? 10 : 2}px solid #000;padding:${sq ? 8 : 12}px 0;${inter(i < 2 ? 800 : 600, sq ? 30 : 38)}"><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join("")}
      <div style="${inter(500, sq ? 18 : 22, 1.35)};padding-top:10px">${esc(t.footnote)}</div></div>`;
    return ms(d, w, h, `background:${tint(B.second, 0.45)};padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;${sq ? "flex-direction:row;align-items:center;gap:30px" : "flex-direction:column;align-items:center;justify-content:space-between"}`,
      `${label}<div style="display:flex;flex-direction:column;align-items:center;gap:18px">${product(d, { w: sq ? 360 : 460, h: sq ? 360 : 460, r: 30, bg: "#fff", shadow: true })}${logo(d, 44)}</div>`);
  },
});

const mealPlan = T({
  id: "meal-plan", name: "Week planner", stage: "mofu", group: "notes",
  why: "A filled-in weekly planner shows exactly what buyers get. Perfect for meal plans, programmes, courses and subscriptions.",
  fields: [F("headline", "Headline"), F("days", "Days (day | plan)", "list"), F("cta", "Button")],
  en: { headline: "Your week, already planned.", days: "Mon | Moong chilla + curd\nTue | Rajma bowl, no rice guilt\nWed | Paneer tikka wrap\nThu | Dal khichdi + salad\nFri | Egg bhurji + 2 roti\nSat | Chole + quinoa\nSun | Cheat meal (planned!)", cta: "Get {product} · {price}" },
  hl: { headline: "Aapka hafta, pehle se planned.", cta: "{product} lo · {price}" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), D = lines(t.days).slice(0, 7).map(pair), cols = sq ? 4 : 2;
    return ms(d, w, h, `background:${B.paper};padding:${topPad(w, h, 56)}px 56px ${botPad(w, h, 56)}px;display:flex;flex-direction:column;gap:${sq ? 20 : 28}px`, `
      <div class="row" style="justify-content:space-between;gap:20px"><div class="fd" style="font-size:${fit(t.headline, sq ? 70 : 86, 26, 50)}px;color:${B.ink};max-width:72%">${esc(t.headline)}</div>${product(d, { w: sq ? 170 : 210, h: sq ? 170 : 210, r: 24, bg: "#fff", shadow: true })}</div>
      <div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:14px;flex:1">${D.map(([a, b], i) => `
        <div style="background:${i === 6 ? B.second : "#fff"};color:${i === 6 ? on(B.second) : B.ink};border-radius:22px;padding:20px 22px;border:3px solid ${tint(B.primary, 0.75)};display:flex;flex-direction:column;gap:8px">
          <div class="row" style="justify-content:space-between"><span style="${inter(800, 26)};letter-spacing:.1em;color:${B.primary}">${esc(a.toUpperCase())}</span>${tick(B.primary, 30)}</div>
          <div style="${inter(600, sq ? 26 : 32, 1.25)}">${esc(b)}</div></div>`).join("")}
        <div style="background:${B.primary};color:${on(B.primary)};border-radius:22px;display:grid;place-items:center;text-align:center;padding:20px;${inter(800, sq ? 28 : 34)}">${esc(t.cta)} →</div></div>`);
  },
});

const coach = T({
  id: "coach-notes", name: "Coach's orders", stage: "mofu", group: "notes",
  why: "A handwritten note on a coach's clipboard. Expert advice, in plain words, with your product as part of the plan.",
  tip: "Keep it to habits and routines, not medical advice.",
  fields: [F("coach", "Coach name"), F("title", "Title"), F("orders", "Orders", "list"), F("sign", "Sign-off")],
  en: { coach: "Coach Vikram", title: "Your first 30 days", orders: "Walk 8,000 steps a day\nProtein in every meal\n1 scoop {product} after training\nSleep before midnight\nNo crash diets. Ever.", sign: "trust the plan. — V" },
  hl: { title: "Aapke pehle 30 din", orders: "Roz 8,000 steps\nHar meal mein protein\nTraining ke baad 1 scoop {product}\nRaat 12 se pehle sona\nCrash diet kabhi nahi", sign: "plan pe bharosa rakho. — V" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), O = lines(t.orders).slice(0, sq ? 4 : 6);
    return ms(d, w, h, `background:${mix(B.primary, "#000", 0.15)};padding:${topPad(w, h, 60)}px 70px ${botPad(w, h, 60)}px;display:flex;align-items:center;justify-content:center`, `
      <div style="position:relative;width:100%;height:100%;background:#A57A4C;border-radius:30px;padding:70px 34px 34px;box-shadow:0 30px 60px -20px rgba(0,0,0,.6)">
        <div style="position:absolute;left:50%;top:-24px;transform:translateX(-50%);width:300px;height:90px;background:linear-gradient(#ddd,#999);border-radius:18px;box-shadow:inset 0 -6px 0 rgba(0,0,0,.2)"></div>
        <div style="width:100%;height:100%;background:#FFFDF6;border-radius:8px;padding:${sq ? 40 : 54}px 46px;display:flex;flex-direction:column;gap:${sq ? 10 : 16}px;background-image:repeating-linear-gradient(#FFFDF6 0 64px,#DCE7F5 64px 66px)">
          <div class="row" style="justify-content:space-between;${inter(800, 24)};letter-spacing:.14em;color:${B.primary}"><span>COACH'S ORDERS</span><span>${esc(t.coach.toUpperCase())}</span></div>
          <div class="fm" style="font-size:${fit(t.title, sq ? 60 : 72, 22, 44)}px;color:#1b1b1b">${esc(t.title)}</div>
          ${O.map((x, i) => `<div class="fh" style="font-size:${fit(x, sq ? 50 : 58, 30, 38)}px;color:#1F3A8A">${i + 1}. ${esc(x)}</div>`).join("")}
          <div class="row" style="margin-top:auto;justify-content:space-between;align-items:flex-end"><div class="fh" style="font-size:48px;color:#C0392B;transform:rotate(-4deg)">${esc(t.sign)}</div>${product(d, { w: sq ? 170 : 230, h: sq ? 170 : 230, r: 18, bg: "#fff", style: "transform:rotate(5deg);box-shadow:0 10px 20px rgba(0,0,0,.2)" })}</div>
        </div></div>`);
  },
});

const youtube = T({
  id: "youtube-review", name: "YouTube review thumbnail", stage: "mofu", group: "proof",
  why: "Looks like a creator's review video. 'I tried it for 30 days' is the most clicked review hook there is.",
  fields: [F("overlay", "Big words on the thumbnail"), F("title", "Video title"), F("channel", "Channel"), F("meta", "Views · time")],
  en: { overlay: "30 DAYS LATER…", title: "I wore {product} for 30 days. Honest review (not sponsored)", channel: "Tech with Tanmay", meta: "214K views · 3 days ago" },
  hl: { overlay: "30 DIN BAAD…", title: "Maine {product} 30 din use kiya. Honest review", channel: "Tech with Tanmay", meta: "2.1 lakh views · 3 din pehle" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h);
    const thumbH = sq ? 560 : tall(w, h) ? 900 : 700;
    return ms(d, w, h, `background:#0F0F0F;padding:${topPad(w, h, 54)}px 44px ${botPad(w, h, 54)}px;display:flex;flex-direction:column;justify-content:center;gap:26px;color:#fff`, `
      <div style="position:relative;height:${thumbH}px;border-radius:24px;overflow:hidden;background:linear-gradient(135deg,${B.second},${B.primary})">
        <div style="position:absolute;right:30px;top:50%;transform:translateY(-50%) rotate(6deg)">${product(d, { w: sq ? 420 : 560, h: sq ? 420 : 560, r: 30, bg: "#fff", shadow: true })}</div>
        <div class="fd" style="position:absolute;left:40px;top:40px;max-width:58%;font-size:${fitLine(t.overlay, 560, 130, 0.6)}px;color:#FFE600;-webkit-text-stroke:6px #000;paint-order:stroke fill;line-height:1">${esc(t.overlay)}</div>
        <div style="position:absolute;left:40px;bottom:40px;width:150px;height:150px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:70px;box-shadow:0 10px 30px rgba(0,0,0,.4)">😳</div>
        <span style="position:absolute;right:20px;bottom:20px;background:rgba(0,0,0,.85);${inter(700, 26)};padding:6px 12px;border-radius:8px">14:32</span>
        <div style="position:absolute;left:0;right:0;bottom:0;height:8px;background:rgba(255,255,255,.3)"><div style="width:72%;height:100%;background:#FF0033"></div></div></div>
      <div class="row" style="gap:22px;align-items:flex-start">${avatar(t.channel, 84, "#FF0033")}
        <div><div style="${inter(700, fit(t.title, 38, 70, 30), 1.3)}">${esc(t.title)}</div><div style="${inter(500, 28)};color:#AAA;margin-top:8px">${esc(t.channel)} ✓ · ${esc(t.meta)}</div></div></div>`);
  },
});

const journey = T({
  id: "journey-map", name: "You are here → goal map", stage: "mofu", group: "compare",
  why: "A little map from 'you are here' to the goal. It shows the path is short and clear, with your product as the route.",
  fields: [F("title", "Title"), F("start", "You are here"), F("steps", "Stops on the way", "list"), F("goal", "Goal")],
  en: { title: "From tired to 'what's your secret?'", start: "Dull, frizzy, falling hair", steps: "Week 2: less hair on the brush\nWeek 6: softer, shinier\nWeek 10: friends start asking", goal: "Hair you leave open", },
  hl: { title: "Thake baal se 'secret kya hai?' tak", start: "Rukhe, girte baal", steps: "Week 2: kanghi pe kam baal\nWeek 6: soft aur chamakdaar\nWeek 10: dost poochne lage", goal: "Baal jo khule chhodo" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), S = lines(t.steps).slice(0, 3), stops = [t.start, ...S, t.goal];
    const H = sq ? 560 : tall(w, h) ? 1060 : 800, W2 = w - 120;
    const pts = stops.map((_, i) => { const k = i / (stops.length - 1); return [60 + (i % 2 ? W2 * 0.62 : W2 * 0.12) + (i === stops.length - 1 ? W2 * 0.2 : 0), 30 + k * (H - 90)]; });
    const path = pts.map((p, i) => (i ? `S${(pts[i - 1][0] + p[0]) / 2 + 160},${(pts[i - 1][1] + p[1]) / 2} ${p[0]},${p[1]}` : `M${p[0]},${p[1]}`)).join(" ");
    return ms(d, w, h, `background:#F2EDE3;padding:${topPad(w, h, 56)}px 60px ${botPad(w, h, 56)}px;display:flex;flex-direction:column;gap:20px;background-image:radial-gradient(#D9D0BF 2px,transparent 2px);background-size:40px 40px`, `
      <div class="row" style="justify-content:space-between;gap:24px"><div class="fd" style="font-size:${fit(t.title, sq ? 62 : 76, 30, 44)}px;color:${B.ink}">${esc(t.title)}</div>${product(d, { w: sq ? 170 : 210, h: sq ? 170 : 210, r: 24, bg: "#fff", shadow: true })}</div>
      <div style="position:relative;height:${H}px">
        <svg width="${w - 120}" height="${H}" style="position:absolute;left:-60px;top:0;overflow:visible"><path d="${path}" fill="none" stroke="${B.primary}" stroke-width="8" stroke-dasharray="4 18" stroke-linecap="round"/></svg>
        ${stops.map((s, i) => { const [x, y] = pts[i], first = i === 0, last = i === stops.length - 1; return `<div style="position:absolute;left:${x - 60 - 26}px;top:${y - 26}px;display:flex;align-items:center;gap:14px;max-width:560px">
          <span style="flex:none;width:52px;height:52px;border-radius:50%;background:${last ? B.second : first ? "#E74C3C" : B.primary};border:5px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.2);display:grid;place-items:center;font-size:24px">${first ? "📍" : last ? "🏁" : ""}</span>
          <span style="background:#fff;border-radius:16px;padding:12px 18px;${inter(first || last ? 800 : 600, sq ? 26 : 30)};color:${B.ink};box-shadow:0 4px 12px rgba(0,0,0,.08)">${first ? "You are here: " : ""}${esc(s)}</span></div>`; }).join("")}
      </div>`);
  },
});

// ── BOFU ──────────────────────────────────────────────────────────────────────
const upi = T({
  id: "upi-success", name: "UPI payment success", stage: "bofu", group: "native",
  why: "The green 'payment successful' screen every Indian knows. It makes buying feel done, easy and safe.",
  fields: [F("amount", "Amount"), F("to", "Paid to"), F("items", "What they get", "list"), F("cta", "Button")],
  en: { amount: "{price}", to: "{brand}", items: "{product}\nFree delivery in 2 days\nCOD available too", cta: "Order yours" },
  hl: { items: "{product}\n2 din mein free delivery\nCOD bhi available", cta: "Apna order karo" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), I = lines(t.items).slice(0, 3);
    return ms(d, w, h, `background:#fff;padding:${topPad(w, h, 56)}px 64px ${botPad(w, h, 56)}px;display:flex;flex-direction:column;align-items:center;gap:${sq ? 16 : 26}px;text-align:center`, `
      <div style="width:${sq ? 150 : 190}px;height:${sq ? 150 : 190}px;border-radius:50%;background:#1DB954;display:grid;place-items:center;box-shadow:0 0 0 22px #E3F7EA"><svg width="60%" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <div style="${inter(700, 34)};color:#1b1b1b;margin-top:10px">Payment successful</div>
      <div style="${inter(800, sq ? 110 : 140, 1)};color:#111;letter-spacing:-.03em">${esc(t.amount)}</div>
      <div style="${inter(500, 30)};color:#555">Paid to <b style="color:#111">${esc(t.to)}</b> · UPI ref ${code(B.name)}0042</div>
      <div style="width:100%;border:2px dashed #DDD;border-radius:24px;padding:${sq ? 20 : 28}px 30px;display:flex;align-items:center;gap:26px;text-align:left">
        ${product(d, { w: sq ? 160 : 200, h: sq ? 160 : 200, r: 20, bg: "#fff" })}
        <div style="display:flex;flex-direction:column;gap:10px">${I.map((x) => `<div class="row" style="gap:12px;${inter(600, sq ? 28 : 32)};color:#222">${tick("#1DB954", 30)}${esc(x)}</div>`).join("")}</div></div>
      <div style="margin-top:auto;width:100%;background:${B.primary};color:${on(B.primary)};border-radius:999px;padding:${sq ? 24 : 30}px;${inter(800, 36)}">${esc(t.cta)} →</div>
      <div class="row" style="gap:10px;${inter(600, 22)};color:#888">🔒 Secure payment · ${logo(d, 30, "#888")}</div>`);
  },
});

const delivery = T({
  id: "delivery-tracking", name: "Order on the way", stage: "bofu", group: "native",
  why: "The live delivery-tracking screen from food and quick-commerce apps. Speed sells, and the map makes it feel real.",
  fields: [F("eta", "Arriving line"), F("title", "Title"), F("steps", "Status steps", "list"), F("note", "Bottom note")],
  en: { eta: "Arriving in 12 min", title: "Your {product} is on the way", steps: "Order placed\nPacked with love\nOut for delivery", note: "Order by 6 PM, get it today in Mumbai, Delhi & Bengaluru" },
  hl: { eta: "12 min mein pahunch raha hai", title: "Aapka {product} raste mein hai", steps: "Order placed\nPyaar se pack hua\nDelivery ke liye nikla", note: "6 baje tak order karo, aaj hi pao" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), S = lines(t.steps).slice(0, 3);
    const mapH = sq ? 430 : tall(w, h) ? 900 : 640;
    return ms(d, w, h, `background:#fff;display:flex;flex-direction:column`, `
      <div style="position:relative;height:${mapH}px;background:#E8EEF2;overflow:hidden;background-image:linear-gradient(90deg,rgba(255,255,255,.9) 22px,transparent 22px),linear-gradient(rgba(255,255,255,.9) 22px,transparent 22px);background-size:180px 160px;background-position:30px 40px">
        <div style="position:absolute;left:60px;top:${topPad(w, h, 40)}px;${inter(800, 30)};background:#fff;border-radius:999px;padding:14px 26px;box-shadow:0 6px 16px rgba(0,0,0,.12)">${esc(t.eta)}</div>
        <svg width="100%" height="100%" style="position:absolute;inset:0"><path d="M140 ${mapH - 80} C 380 ${mapH - 200}, 300 ${mapH * 0.45}, 620 ${mapH * 0.4} S 900 ${mapH * 0.25}, 940 ${mapH * 0.2}" stroke="${B.primary}" stroke-width="12" fill="none" stroke-linecap="round"/></svg>
        <div style="position:absolute;left:100px;top:${mapH - 130}px;width:80px;height:80px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:42px;box-shadow:0 6px 16px rgba(0,0,0,.2)">🛵</div>
        <div style="position:absolute;left:900px;top:${mapH * 0.2 - 60}px;font-size:70px">📍</div></div>
      <div style="flex:1;margin-top:-40px;background:#fff;border-radius:40px 40px 0 0;padding:${sq ? 34 : 46}px 60px ${botPad(w, h, 50)}px;display:flex;flex-direction:column;gap:${sq ? 16 : 24}px;position:relative">
        <div class="row" style="gap:26px">${product(d, { w: sq ? 140 : 180, h: sq ? 140 : 180, r: 22, bg: "#fff", style: "border:2px solid #eee" })}<div class="fd" style="font-size:${fit(t.title, sq ? 52 : 62, 30, 38)}px;color:#111">${esc(t.title)}</div></div>
        <div style="display:flex;flex-direction:column;gap:14px">${S.map((x, i) => `<div class="row" style="gap:16px;${inter(i === S.length - 1 ? 800 : 600, sq ? 28 : 32)};color:${i === S.length - 1 ? B.primary : "#333"}">${tick(i === S.length - 1 ? B.primary : "#1DB954", 32)}${esc(x)}</div>`).join("")}</div>
        <div style="margin-top:auto;${inter(600, 26)};color:#666;background:#F5F5F5;border-radius:16px;padding:16px 20px">${esc(t.note)}</div></div>`);
  },
});

const boarding = T({
  id: "boarding-pass", name: "Boarding pass", stage: "bofu", group: "letter",
  why: "A ticket from where they are to where they want to be. It turns buying into a trip they've already booked.",
  fields: [F("from", "From (code | words)"), F("to", "To (code | words)"), F("flight", "Flight"), F("date", "Date"), F("note", "Bottom line")],
  en: { from: "TRD | Tired", to: "STR | Strong", flight: "FIT 2027", date: "Departs today", note: "Your ticket: {product} · {price}" },
  hl: { from: "THK | Thaka hua", to: "FIT | Fit", flight: "FIT 2027", date: "Aaj hi nikalna hai", note: "Aapka ticket: {product} · {price}" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), [fc, fw] = pair(t.from), [tc, tw] = pair(t.to);
    const cell = (k: string, v: string) => `<div><div style="${inter(700, 22)};color:#888;letter-spacing:.12em">${k}</div><div style="${inter(800, 32)};color:#111">${esc(v)}</div></div>`;
    return ms(d, w, h, `background:${B.primary};padding:${topPad(w, h, 70)}px 60px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:center;gap:30px`, `
      <div style="background:#fff;border-radius:34px;overflow:hidden;box-shadow:0 40px 70px -30px rgba(0,0,0,.6)">
        <div class="row" style="justify-content:space-between;background:${B.ink};color:#fff;padding:26px 40px">${logo(d, 40, "#fff")}<span style="${inter(800, 26)};letter-spacing:.2em">BOARDING PASS</span></div>
        <div style="padding:${sq ? 34 : 46}px 40px;display:flex;flex-direction:column;gap:${sq ? 22 : 32}px">
          <div class="row" style="justify-content:space-between;align-items:center">
            <div><div class="fd" style="font-size:${sq ? 120 : 140}px;color:#111;line-height:1">${esc(fc)}</div><div style="${inter(600, 30)};color:#666">${esc(fw)}</div></div>
            <div style="font-size:70px;color:${B.primary}">✈</div>
            <div style="text-align:right"><div class="fd" style="font-size:${sq ? 120 : 140}px;color:${B.primary};line-height:1">${esc(tc)}</div><div style="${inter(600, 30)};color:#666">${esc(tw)}</div></div></div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px">${cell("FLIGHT", t.flight)}${cell("DATE", t.date)}${cell("SEAT", "1A")}${cell("GATE", "COD")}</div></div>
        <div style="border-top:4px dashed #DDD;position:relative;padding:${sq ? 26 : 34}px 40px;display:flex;align-items:center;gap:26px">
          <span style="position:absolute;left:-26px;top:-28px;width:52px;height:52px;border-radius:50%;background:${B.primary}"></span><span style="position:absolute;right:-26px;top:-28px;width:52px;height:52px;border-radius:50%;background:${B.primary}"></span>
          ${product(d, { w: sq ? 150 : 190, h: sq ? 150 : 190, r: 20, bg: "#fff" })}
          <div style="flex:1;${inter(800, fit(t.note, 38, 40, 28))};color:#111">${esc(t.note)}</div>
          <div style="width:${sq ? 150 : 180}px;height:${sq ? 150 : 180}px;background:repeating-linear-gradient(90deg,#111 0 5px,#fff 5px 9px,#111 9px 11px,#fff 11px 16px);border-radius:6px"></div></div></div>`);
  },
});

const wedding = T({
  id: "wedding-card", name: "Wedding-card invite", stage: "bofu", group: "offer",
  why: "An Indian wedding-card invite for your sale or launch. Festive, warm, impossible to scroll past in shaadi season.",
  fields: [F("top", "Top blessing"), F("invite", "Invite line"), F("event", "The event"), F("details", "Date and place"), F("cta", "RSVP line")],
  en: { top: "॥ Shubh Aarambh ॥", invite: "With love, {brand} invites you to", event: "The Big Shaadi Sale", details: "Till Sunday · {off}% off every piece · {site}", cta: "RSVP: shop the collection" },
  hl: { invite: "Pyaar ke saath, {brand} aapko bulata hai", event: "Shaadi Season Sale", details: "Ravivaar tak · har piece pe {off}% off · {site}", cta: "RSVP: collection dekho" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h);
    const gold = "#C9A04A", red = "#7A1426";
    return ms(d, w, h, `background:${red};padding:${topPad(w, h, 50)}px 50px ${botPad(w, h, 50)}px;display:flex;align-items:center;justify-content:center`, `
      <div style="width:100%;height:100%;background:#FFF7E8;border:10px double ${gold};outline:4px solid ${gold};outline-offset:-26px;border-radius:24px;padding:${sq ? 54 : 70}px 60px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;position:relative">
        <div style="position:absolute;left:30px;top:30px;font-size:64px">🪔</div><div style="position:absolute;right:30px;top:30px;font-size:64px">🪔</div>
        <div class="fs" style="font-size:44px;color:${red}">${esc(t.top)}</div>
        <div style="${inter(500, 30)};color:#6b4a2a;font-style:italic">${esc(t.invite)}</div>
        <div class="fs" style="font-size:${fit(t.event, sq ? 104 : 124, 22, 62)}px;color:${red};line-height:1">${esc(t.event)}</div>
        <div style="width:60%;height:4px;background:linear-gradient(90deg,transparent,${gold},transparent)"></div>
        ${product(d, { w: sq ? 300 : 420, h: sq ? 300 : 420, r: 999, bg: "#fff", style: `border:8px solid ${gold}` })}
        <div style="${inter(700, fit(t.details, 34, 50, 26))};color:#3b2a1a">${esc(t.details)}</div>
        <div style="background:${red};color:#FFF7E8;border-radius:999px;padding:18px 36px;${inter(800, 30)}">${esc(t.cta)}</div></div>`);
  },
});

const invite = T({
  id: "calendar-invite", name: "Calendar invite", stage: "bofu", group: "native",
  why: "A meeting invite for a free call or demo. Perfect for services and coaching: one tap and it's in their calendar.",
  fields: [F("title", "Event title"), F("when", "When"), F("with", "With"), F("agenda", "What happens", "list"), F("cta", "Button")],
  en: { title: "Free 15-min call: plan your first month", when: "Any day this week · 15 min", with: "Riya, certified nutritionist at {brand}", agenda: "Your goal and routine\nA plan that fits Indian meals\nIs {product} right for you?", cta: "Book my free call" },
  hl: { title: "Free 15 min call: pehla mahina plan karo", when: "Is hafte koi bhi din · 15 min", agenda: "Aapka goal aur routine\nIndian khaane wala plan\nKya {product} aapke liye sahi hai?", cta: "Free call book karo" },
  render(d, w, h) {
    const t = d.t, B = d.brand, sq = square(w, h), A = lines(t.agenda).slice(0, 3);
    return ms(d, w, h, `background:${tint(B.primary, 0.85)};padding:${topPad(w, h, 60)}px 56px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;justify-content:center;gap:28px`, `
      <div style="background:#fff;border-radius:30px;box-shadow:0 30px 60px -30px rgba(0,0,0,.35);overflow:hidden">
        <div style="height:24px;background:${B.primary}"></div>
        <div style="padding:${sq ? 36 : 48}px 44px;display:flex;flex-direction:column;gap:${sq ? 18 : 26}px">
          <div class="row" style="gap:16px"><span style="width:34px;height:34px;border-radius:8px;background:${B.primary}"></span><span style="${inter(600, 26)};color:#666">Invitation</span></div>
          <div style="${inter(700, fit(t.title, sq ? 54 : 62, 40, 38), 1.2)};color:#1F1F1F">${esc(t.title)}</div>
          <div class="row" style="gap:16px;${inter(500, 30)};color:#3c4043">🕒 ${esc(t.when)}</div>
          <div class="row" style="gap:16px;${inter(500, 30)};color:#3c4043">👤 ${esc(t.with)}</div>
          <div class="row" style="gap:16px;${inter(500, 30)};color:#3c4043">📹 Video call link added</div>
          <div style="border-top:2px solid #eee;padding-top:20px;display:flex;flex-direction:column;gap:10px">${A.map((x) => `<div style="${inter(500, sq ? 28 : 30)};color:#3c4043">• ${esc(x)}</div>`).join("")}</div>
          <div class="row" style="gap:14px;margin-top:6px"><span style="flex:1;text-align:center;background:${B.primary};color:${on(B.primary)};border-radius:999px;padding:22px;${inter(800, 32)}">${esc(t.cta)}</span><span style="text-align:center;border:2px solid #ddd;border-radius:999px;padding:20px 30px;${inter(600, 28)};color:#555">Maybe</span></div>
        </div></div>
      <div class="row" style="justify-content:center">${logo(d, 40)}</div>`);
  },
});

export const newTofu = [wrapped, weather, dating, scorecard, recipe, linkedin, quiz];
export const newMofu = [nutrition, mealPlan, coach, youtube, journey];
export const newBofu = [upi, delivery, boarding, wedding, invite];
