// MOFU: build belief and handle doubt. One proof device per ad.
import type { Template } from "./types";
import { avatar, cross, esc, fit, fitLine, lines, logo, mix, on, pad, pair, product, root, square, stars, tall, tick } from "./kit";

const usVsThem: Template = {
  id: "us-vs-them", name: "Us vs them table", stage: "mofu", group: "compare", inspired: [31, 105],
  why: "A side-by-side table does the comparing for them. Ticks against crosses read in two seconds.",
  tip: "Compare against “other brands” in general. Never name or show a real competitor.",
  fields: [
    { key: "headline", label: "Headline" },
    { key: "them", label: "Other column name" },
    { key: "rows", label: "What you win on", kind: "list" },
  ],
  sample: {
    en: { headline: "Not all serums are made equal", them: "Others", rows: "Fragrance-free\nBuilt for Indian skin and humidity\nVisible results in 4 weeks\nUnder ₹700\nCash on delivery" },
    hl: { headline: "Har serum ek jaisa nahi hota", them: "Baaki", rows: "Bilkul fragrance-free\nIndian skin aur humidity ke liye\n4 hafte mein farak dikhe\n₹700 se kam\nCash on delivery" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const rows = lines(t.rows).slice(0, sq ? 4 : 6);
    const rh = sq ? 100 : 118;
    const body = rows.map((r, i) => `<div class="row" style="height:${rh}px;border-top:2px solid ${mix(B.ink, B.paper, 0.85)}">
      <div style="flex:1;font-size:${sq ? 34 : 38}px;font-weight:600;padding-right:20px">${esc(r)}</div>
      <div style="width:220px;height:100%;display:grid;place-items:center;background:${mix(B.primary, "#ffffff", i % 2 ? 0.88 : 0.82)}">${tick(B.primary, 54)}</div>
      <div style="width:200px;display:grid;place-items:center">${cross("#B9B2A8", 50)}</div></div>`).join("");
    return root(d, w, h, `background:${B.paper};color:${B.ink};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column`, `
      <div class="row" style="justify-content:space-between;margin-bottom:${sq ? 26 : 40}px">${logo(d, 44)}</div>
      <div class="fd" style="font-size:${fit(t.headline, sq ? 84 : 100, 30, 56)}px;margin-bottom:${sq ? 30 : 50}px">${esc(t.headline)}</div>
      <div class="row" style="align-items:flex-end">
        <div style="flex:1"></div>
        <div class="col" style="width:220px;align-items:center;gap:10px;background:${B.primary};color:${on(B.primary, B.ink)};border-radius:28px 28px 0 0;padding:18px 10px">${product(d, { w: 120, h: 120, r: 18 })}<b style="font-size:26px;text-align:center;line-height:1.1">${esc(B.name)}</b></div>
        <div style="width:200px;text-align:center;font-size:30px;font-weight:700;opacity:.6;padding-bottom:18px">${esc(t.them)}</div>
      </div>
      <div>${body}</div>`);
  },
};

const receipt: Template = {
  id: "receipt", name: "Receipt reframe", stage: "mofu", group: "compare", inspired: [10, 81],
  why: "Breaking the price into “per day” makes it feel small. A receipt makes the maths look honest.",
  fields: [
    { key: "headline", label: "Headline" },
    { key: "items", label: "Receipt lines", kind: "list", hint: "label | amount" },
    { key: "totalLabel", label: "Total label" },
    { key: "total", label: "Total" },
    { key: "footer", label: "Bottom line" },
  ],
  sample: {
    en: { headline: "The maths on {product}", items: "1 bottle | {price}\nLasts | 60 days\nCost per day | ₹11\nYour daily chai | ₹20", totalLabel: "COST PER GLOW", total: "₹11/day", footer: "Cheaper than your chai. Thank you, come again." },
    hl: { headline: "{product} ka hisaab", items: "1 bottle | {price}\nChalti hai | 60 din\nRoz ka kharcha | ₹11\nAapki roz ki chai | ₹20", totalLabel: "ROZ KA KHARCHA", total: "₹11/din", footer: "Chai se bhi sasta. Dhanyavaad, phir aana." },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const items = lines(t.items).slice(0, sq ? 4 : 6).map((l) => { const [a, b] = pair(l); return `<div class="row" style="justify-content:space-between;gap:20px"><span>${esc(a)}</span><span>${esc(b)}</span></div>`; }).join("");
    const teeth = 24, zig = "polygon(0 0,100% 0," + Array.from({ length: teeth * 2 + 1 }, (_, i) => `${100 - (i / (teeth * 2)) * 100}% ${i % 2 ? "calc(100% - 22px)" : "100%"}`).join(",") + ")";
    return root(d, w, h, `background:${B.primary};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;align-items:center;gap:${sq ? 26 : 40}px`, `
      <div class="fd" style="font-size:${fit(t.headline, sq ? 74 : 88, 26, 52)}px;color:${on(B.primary, B.ink)};text-align:center">${esc(t.headline)}</div>
      <div class="fc" style="width:${sq ? 660 : 760}px;background:#FFFEFA;color:#222;padding:${sq ? 40 : 56}px 54px ${sq ? 56 : 76}px;transform:rotate(-1.5deg);box-shadow:0 30px 60px -28px rgba(0,0,0,.5);clip-path:${zig};font-size:${sq ? 30 : 34}px;line-height:1.55">
        <div style="text-align:center;font-weight:700;font-size:${sq ? 38 : 42}px;letter-spacing:.06em">${esc(B.name.toUpperCase())}</div>
        <div style="text-align:center;font-size:24px;opacity:.7;margin-bottom:12px">${esc(B.site || "")} · ORDER #${String(Math.abs([...B.name].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % 90000 + 10000)}</div>
        <div style="border-top:3px dashed #999;margin:14px 0"></div>${items}<div style="border-top:3px dashed #999;margin:14px 0"></div>
        <div class="row" style="justify-content:space-between;font-weight:700;font-size:${sq ? 40 : 48}px"><span>${esc(t.totalLabel)}</span><span>${esc(t.total)}</span></div>
        <div style="text-align:center;margin-top:18px;font-size:24px;opacity:.8">${esc(t.footer)}</div>
        <div style="height:70px;margin:20px auto 0;width:80%;background:repeating-linear-gradient(90deg,#222 0 4px,transparent 4px 7px,#222 7px 9px,transparent 9px 14px,#222 14px 20px,transparent 20px 23px)"></div>
      </div>`);
  },
};

const venn: Template = {
  id: "venn", name: "Venn diagram", stage: "mofu", group: "compare", inspired: [12, 49],
  why: "Two things people want, and your product sitting right where they overlap. Smart, simple, shareable.",
  fields: [
    { key: "headline", label: "Headline" },
    { key: "left", label: "Left circle" },
    { key: "right", label: "Right circle" },
    { key: "center", label: "Middle label" },
  ],
  sample: {
    en: { headline: "Finally, you don't have to choose", left: "Actually works", right: "Feels like nothing", center: "{product}" },
    hl: { headline: "Ab choose karne ki zaroorat nahi", left: "Sach mein kaam kare", right: "Lagaao toh pata bhi na chale", center: "{product}" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const R = sq ? 270 : 310, cx = w / 2, gap = R * 0.58;
    const cy = sq ? 620 : tall(w, h) ? 1000 : 800;
    const circ = (x: number, c: string) => `<div style="position:absolute;left:${x - R}px;top:${cy - R}px;width:${R * 2}px;height:${R * 2}px;border-radius:50%;background:${c};mix-blend-mode:multiply;opacity:.9"></div>`;
    const lab = (x: number, s: string, al: string) => `<div class="fd" style="position:absolute;left:${x - 120}px;top:${cy - 50}px;width:240px;z-index:2;text-align:${al};font-size:${fit(s, 46, 14, 30)}px;color:${B.ink}">${esc(s)}</div>`;
    return root(d, w, h, `background:${B.paper};padding:${P.t}px ${P.x}px`, `
      <div class="row" style="justify-content:space-between">${logo(d, 44)}</div>
      <div class="fd" style="margin-top:${sq ? 20 : 40}px;font-size:${fit(t.headline, sq ? 76 : 92, 30, 54)}px;color:${B.ink};text-align:center">${esc(t.headline)}</div>
      ${circ(cx - gap, mix(B.second, "#ffffff", 0.35))}${circ(cx + gap, mix(B.primary, "#ffffff", 0.3))}
      ${lab(cx - gap - R * 0.42, t.left, "center")}${lab(cx + gap + R * 0.42, t.right, "center")}
      <div class="col" style="position:absolute;left:${cx - 130}px;top:${cy - 150}px;width:260px;align-items:center;gap:14px">${product(d, { w: 210, h: 210, r: 105, shadow: true })}<b style="font-size:28px;text-align:center;color:${B.ink};background:#fff;padding:6px 14px;border-radius:999px">${esc(t.center)}</b></div>`);
  },
};

const ingredients: Template = {
  id: "ingredient-callout", name: "Ingredient callouts", stage: "mofu", group: "proof", inspired: [8, 23, 78, 102],
  why: "Labelled arrows turn a bottle into a reason to believe. Shoppers who read labels love this.",
  tip: "Only list ingredients and benefits that are really in the product.",
  fields: [
    { key: "headline", label: "Headline" },
    { key: "callouts", label: "Callouts", kind: "list", hint: "Ingredient | what it does (up to 4)" },
  ],
  sample: {
    en: { headline: "What's inside matters", callouts: "5% Niacinamide | evens tone\nCeramides | repairs the barrier\nPanthenol | calms redness\n0% fragrance | gentle every day" },
    hl: { headline: "Andar kya hai, wahi matter karta hai", callouts: "5% Niacinamide | skin tone ek jaisa\nCeramides | barrier repair\nPanthenol | redness kam\n0% fragrance | roz ke liye gentle" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const items = lines(t.callouts).slice(0, 4).map(pair);
    const ps = sq ? 420 : 500, top0 = sq ? 300 : tall(w, h) ? 620 : 400;
    const cx = w / 2, cy = top0 + ps / 2;
    const spots = [[90, top0 - 20], [w - 90 - 330, top0 + 40], [90, top0 + ps - 120], [w - 90 - 330, top0 + ps - 60]];
    const tags = items.map(([a, b], i) => { const [x, y] = spots[i]; return `<div style="position:absolute;left:${x}px;top:${y}px;width:330px;background:#fff;border-radius:22px;padding:18px 22px;box-shadow:0 14px 30px -16px rgba(0,0,0,.35);z-index:2"><b style="font-size:30px;display:block">${esc(a)}</b><span style="font-size:24px;opacity:.75">${esc(b)}</span></div>`; }).join("");
    const linesSvg = items.map((_, i) => { const [x, y] = spots[i]; const lx = x < cx ? x + 330 : x, ly = y + 50; return `<line x1="${lx}" y1="${ly}" x2="${cx + (x < cx ? -60 : 60)}" y2="${cy + (y < cy ? -60 : 60)}" stroke="${B.ink}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/><circle cx="${cx + (x < cx ? -60 : 60)}" cy="${cy + (y < cy ? -60 : 60)}" r="9" fill="${B.primary}"/>`; }).join("");
    return root(d, w, h, `background:${mix(B.primary, "#ffffff", 0.84)};color:${B.ink};padding:${P.t}px ${P.x}px`, `
      <div class="row" style="justify-content:space-between">${logo(d, 44)}</div>
      <div class="fd" style="margin-top:${sq ? 16 : 30}px;font-size:${fit(t.headline, sq ? 76 : 92, 26, 54)}px;text-align:center">${esc(t.headline)}</div>
      <div style="position:absolute;left:${cx - ps / 2}px;top:${top0}px">${product(d, { w: ps, h: ps, r: ps / 2, shadow: true })}</div>
      <svg style="position:absolute;inset:0;z-index:1" width="${w}" height="${h}" aria-hidden="true">${linesSvg}</svg>${tags}
      <div class="fd" style="position:absolute;left:0;right:0;bottom:${tall(w, h) ? 340 : 60}px;text-align:center;font-size:44px">${esc(d.product.name)}</div>`);
  },
};

const whatsapp: Template = {
  id: "whatsapp-chat", name: "WhatsApp chat", stage: "mofu", group: "native", inspired: [34, 91],
  why: "A friend recommending it on chat is the most trusted ad there is. Indians live on WhatsApp.",
  tip: "Keep it believable: no prices or claims a friend wouldn't say.",
  fields: [
    { key: "contact", label: "Chat name" },
    { key: "messages", label: "Messages", kind: "list", hint: "Start each line with me: or them:. Write [photo] for your product photo." },
  ],
  sample: {
    en: { contact: "Riya", messages: "them: ok your skin looks UNREAL lately\nthem: what are you using??\nme: lol it's just one serum\nme: [photo]\nme: {product}. been 3 weeks\nthem: ordering rn 😭" },
    hl: { contact: "Riya", messages: "them: yaar teri skin aajkal kamaal lag rahi hai\nthem: kya laga rahi hai??\nme: haha bas ek serum\nme: [photo]\nme: {product}. 3 hafte ho gaye\nthem: abhi order kar rahi hoon 😭" },
  },
  render(d, w, h) {
    const P = pad(w, h), t = d.t, sq = square(w, h);
    const msgs = lines(t.messages).slice(0, sq ? 5 : 7);
    const fs = sq ? 32 : 36;
    const bubbles = msgs.map((m, i) => {
      const me = /^me\s*:/i.test(m), text = m.replace(/^(me|them)\s*:\s*/i, "");
      const time = `<span style="font-size:20px;color:#667781;margin-left:14px;white-space:nowrap">9:4${i} pm${me ? ' <span style="color:#53BDEB">✓✓</span>' : ""}</span>`;
      const isPhoto = /^\[photo\]$/i.test(text);
      const inner = isPhoto ? product(d, { w: sq ? 300 : 380, h: sq ? 300 : 380, r: 14, fill: true }) : `<span>${esc(text)}</span>${time}`;
      return `<div style="align-self:${me ? "flex-end" : "flex-start"};max-width:78%;background:${me ? "#D9FDD3" : "#fff"};border-radius:18px;padding:${isPhoto ? "8px" : "16px 22px"};font-size:${fs}px;line-height:1.35;box-shadow:0 1px 1px rgba(0,0,0,.12);display:flex;align-items:flex-end;flex-wrap:wrap">${inner}</div>`;
    }).join("");
    return root(d, w, h, `background:#EFE7DE;display:flex;flex-direction:column`, `
      <div class="row" style="background:#fff;padding:${tall(w, h) ? P.t - 40 : 34}px 40px 26px;gap:22px;border-bottom:1px solid #ddd">
        <span style="font-size:44px;color:#54656f">‹</span>${avatar(t.contact, 76, "#25D366")}<div class="col"><b style="font-size:36px;color:#111b21">${esc(t.contact)}</b><span style="font-size:24px;color:#667781">online</span></div></div>
      <div class="col" style="flex:1;padding:30px 36px;gap:16px;background-image:radial-gradient(rgba(0,0,0,.04) 2px,transparent 2px);background-size:36px 36px;justify-content:flex-end;padding-bottom:${tall(w, h) ? P.b : 40}px">${bubbles}</div>`);
  },
};

const tweet: Template = {
  id: "tweet-review", name: "Tweet testimonial", stage: "mofu", group: "proof", inspired: [86],
  why: "A real customer's post, blown up, feels like word of mouth, not a brand talking.",
  tip: "Use a real customer post, with their permission. Never write a fake one.",
  fields: [
    { key: "name", label: "Customer name" },
    { key: "handle", label: "Handle" },
    { key: "text", label: "Their post", kind: "long" },
    { key: "date", label: "Date line" },
  ],
  sample: {
    en: { name: "Ananya", handle: "@ananya.writes", text: "not to be dramatic but {product} is the first thing that's actually fixed my skin barrier. 3 weeks in and no more random redness", date: "10:12 AM · 14 Mar" },
    hl: { name: "Ananya", handle: "@ananya.writes", text: "dramatic nahi ho rahi but {product} pehli cheez hai jisne sach mein skin barrier theek kiya. 3 hafte, aur random redness gayab", date: "10:12 AM · 14 Mar" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    return root(d, w, h, `background:${B.primary};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;justify-content:center;gap:40px`, `
      <div style="background:#fff;border-radius:36px;padding:48px;box-shadow:0 30px 60px -30px rgba(0,0,0,.45)">
        <div class="row" style="gap:22px">${avatar(t.name, 96, B.second)}<div class="col"><b style="font-size:38px;color:#0f1419">${esc(t.name)}</b><span style="font-size:30px;color:#536471">${esc(t.handle)}</span></div></div>
        <div style="font-size:${fit(t.text, sq ? 46 : 54, 110, 34)}px;line-height:1.32;color:#0f1419;margin:30px 0">${esc(t.text)}</div>
        <div style="font-size:28px;color:#536471;border-bottom:1px solid #eff3f4;padding-bottom:22px">${esc(t.date)}</div>
        <div class="row" style="gap:50px;padding-top:22px;font-size:28px;color:#536471"><span>♡ <b style="color:#0f1419">2.4K</b></span><span>↻ <b style="color:#0f1419">318</b></span><span>💬 <b style="color:#0f1419">96</b></span></div>
      </div>
      <div class="row" style="gap:24px;justify-content:center">${product(d, { w: sq ? 150 : 200, h: sq ? 150 : 200, r: 26, shadow: true })}<div>${logo(d, 50, on(B.primary, B.ink))}</div></div>`);
  },
};

const igComments: Template = {
  id: "ig-comments", name: "Instagram comments", stage: "mofu", group: "native", inspired: [85, 107],
  why: "A pile of happy comments under a post is social proof people already trust and scroll through daily.",
  tip: "Copy real comments from your own posts.",
  fields: [
    { key: "comments", label: "Comments", kind: "list", hint: "username | comment" },
  ],
  sample: {
    en: { comments: "priya.k | ordered on Monday, my skin calmed down by Friday. not even kidding\nrahul_m | bought it for my sister, now I'm stealing it\nsneha.dixit | the texture!! no sticky feeling at all\nmeghna_s | 3rd bottle. that's the review" },
    hl: { comments: "priya.k | Monday ko order kiya, Friday tak skin shaant. sach mein\nrahul_m | behen ke liye liya tha, ab main chura raha hoon\nsneha.dixit | texture!! bilkul sticky nahi\nmeghna_s | teesri bottle. bas yahi review hai" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const cs = lines(t.comments).slice(0, sq ? 3 : 4).map(pair);
    const ph = sq ? 380 : tall(w, h) ? 640 : 520;
    const pal = [B.primary, B.second, "#7C5CFF", "#22A06B"];
    const list = cs.map(([u, c], i) => `<div class="row" style="gap:22px;align-items:flex-start;padding:16px 0">${avatar(u, 64, pal[i % 4])}<div style="flex:1;font-size:${sq ? 30 : 33}px;line-height:1.35;color:#000"><b>${esc(u)}</b> ${esc(c)}<div style="font-size:24px;color:#737373;margin-top:8px">${i + 2}d · ${(i + 1) * 37} likes · Reply</div></div><span style="font-size:30px;color:#737373">♡</span></div>`).join("");
    return root(d, w, h, `background:#fff;padding:${tall(w, h) ? P.t : 40}px 40px ${P.b}px;display:flex;flex-direction:column`, `
      <div class="row" style="gap:18px;margin-bottom:20px">${avatar(B.name, 64, B.primary)}<b style="font-size:32px">${esc(B.name.toLowerCase().replace(/\s+/g, ""))}</b><span style="margin-left:auto;font-size:40px;line-height:0">···</span></div>
      ${product(d, { w: "100%", h: ph, r: 6, fill: true })}
      <div class="row" style="gap:30px;font-size:44px;padding:20px 4px">♥︎ <span>💬</span> <span>➤</span></div>
      <b style="font-size:30px;margin-bottom:10px">${(cs.length * 1231).toLocaleString("en-IN")} likes</b>
      <div style="border-top:1px solid #efefef">${list}</div>`);
  },
};

const timeline: Template = {
  id: "results-timeline", name: "Results timeline", stage: "mofu", group: "proof", inspired: [69, 90, 103, 143],
  why: "Showing what happens week by week sets honest expectations and makes the result feel reachable.",
  tip: "Describe what most customers notice. Add “results vary” if it applies.",
  fields: [
    { key: "headline", label: "Headline" },
    { key: "steps", label: "Steps", kind: "list", hint: "When | what happens" },
    { key: "note", label: "Small print" },
  ],
  sample: {
    en: { headline: "What to expect with {product}", steps: "Day 1 | Skin feels calm and hydrated\nWeek 1 | Less tightness after washing\nWeek 2 | Redness starts to fade\nWeek 4 | Smoother, even-looking skin", note: "Based on what our customers tell us. Results vary." },
    hl: { headline: "{product} ke saath kya hoga", steps: "Din 1 | Skin shaant aur hydrated\nHafta 1 | Face wash ke baad khinchaav kam\nHafta 2 | Redness kam hone lagti hai\nHafta 4 | Smooth, ek jaisi skin", note: "Customers ke feedback pe based. Results alag ho sakte hain." },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const st = lines(t.steps).slice(0, sq ? 4 : 5).map(pair);
    const items = st.map(([a, b], i) => `<div class="row" style="gap:28px;align-items:flex-start;position:relative;padding-bottom:${sq ? 26 : 44}px">
      <span style="width:46px;height:46px;border-radius:50%;background:${i === st.length - 1 ? B.primary : "#fff"};border:6px solid ${B.primary};flex:none;position:relative;z-index:1"></span>
      <div class="col" style="gap:4px"><b class="fd" style="font-size:${sq ? 40 : 52}px;color:${B.primary}">${esc(a)}</b><span style="font-size:${sq ? 30 : 38}px">${esc(b)}</span></div></div>`).join("");
    const ps = sq ? 320 : 380;
    return root(d, w, h, `background:${B.paper};color:${B.ink};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column`, `
      <div class="row" style="justify-content:space-between">${logo(d, 44)}</div>
      <div class="fd" style="margin:${sq ? 18 : 34}px 0 ${sq ? 30 : 50}px;font-size:${fit(t.headline, sq ? 76 : 88, 30, 52)}px">${esc(t.headline)}</div>
      <div class="row" style="align-items:flex-start;gap:30px;flex:1">
        <div style="flex:1;position:relative"><div style="position:absolute;left:20px;top:20px;bottom:${sq ? 40 : 60}px;width:6px;background:${mix(B.primary, "#ffffff", 0.5)}"></div>${items}</div>
        ${product(d, { w: ps, h: ps * 1.25, r: 30, shadow: true, fill: true })}
      </div>
      <div style="font-size:22px;opacity:.6">${esc(t.note)}</div>`);
  },
};

const beforeAfter: Template = {
  id: "before-after", name: "Before / after (words)", stage: "mofu", group: "compare", inspired: [14, 55],
  why: "Before vs after is the oldest proof format there is. Using words, not edited photos, keeps it honest.",
  fields: [
    { key: "headline", label: "Headline" },
    { key: "beforeLabel", label: "Before label" },
    { key: "before", label: "Before", kind: "list" },
    { key: "afterLabel", label: "After label" },
    { key: "after", label: "After", kind: "list" },
  ],
  sample: {
    en: { headline: "Same skin. 4 weeks apart.", beforeLabel: "Before", before: "Tight after every wash\nRandom red patches\nMakeup sits on dry spots", afterLabel: "After {product}", after: "Soft, comfy all day\nCalmer, even tone\nMakeup glides on" },
    hl: { headline: "Wahi skin. 4 hafte ka farak.", beforeLabel: "Pehle", before: "Har wash ke baad khinchaav\nRandom red patches\nDry spots pe makeup atakta", afterLabel: "{product} ke baad", after: "Din bhar soft aur comfy\nShaant, ek jaisa tone\nMakeup smooth lagta" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const col = (lab: string, list: string, good: boolean) => `<div class="col" style="flex:1;border-radius:30px;padding:36px 30px;gap:22px;background:${good ? B.primary : "#E7E2DA"};color:${good ? on(B.primary, B.ink) : "#5C554D"}">
      <b class="fd" style="font-size:${fit(lab, 50, 14, 32)}px">${esc(lab)}</b>
      ${lines(list).slice(0, sq ? 3 : 4).map((x) => `<div class="row" style="gap:16px;align-items:flex-start;font-size:${sq ? 30 : 38}px;font-weight:600">${good ? tick("#fff", 42) : cross("#A49B90", 42)}<span>${esc(x)}</span></div>`).join("")}</div>`;
    return root(d, w, h, `background:${B.paper};color:${B.ink};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;gap:${sq ? 26 : 40}px`, `
      <div class="row" style="justify-content:space-between">${logo(d, 44)}</div>
      <div class="fd" style="font-size:${fit(t.headline, sq ? 80 : 96, 26, 54)}px">${esc(t.headline)}</div>
      <div class="row" style="gap:20px;align-items:stretch">${col(t.beforeLabel, t.before, false)}${col(t.afterLabel, t.after, true)}</div>
      <div class="row" style="justify-content:center;margin-top:auto">${product(d, { w: sq ? 220 : 330, h: sq ? 220 : 330, r: 30, shadow: true })}</div>`);
  },
};

const review: Template = {
  id: "review-hero", name: "Big review", stage: "mofu", group: "proof", inspired: [20, 62, 116],
  why: "One strong review set huge beats ten small ones. The stars do the trust work instantly.",
  tip: "Use a real review from your store or Google, word for word.",
  fields: [
    { key: "quote", label: "Review", kind: "long" },
    { key: "name", label: "Customer name" },
    { key: "meta", label: "Under the name" },
    { key: "rating", label: "Stars (1-5)" },
  ],
  sample: {
    en: { quote: "I've wasted so much money on serums. This is the first one I've repurchased.", name: "Kavya S.", meta: "Verified buyer · Pune", rating: "5" },
    hl: { quote: "Itne serums pe paise barbaad kiye. Yeh pehla hai jo maine dobara khareeda.", name: "Kavya S.", meta: "Verified buyer · Pune", rating: "5" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const ps = sq ? 300 : 420;
    return root(d, w, h, `background:${B.paper};color:${B.ink};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column`, `
      <div class="row" style="justify-content:space-between">${logo(d, 44)}${stars(Number(t.rating) || 5, sq ? 44 : 52)}</div>
      <div class="fs" style="font-size:${sq ? 200 : 240}px;line-height:.6;color:${B.primary};margin-top:${sq ? 40 : 60}px;height:${sq ? 90 : 110}px">“</div>
      <div class="fs" style="font-size:${fit(t.quote, sq ? 74 : 86, 70, 48)}px;line-height:1.08;font-style:italic">${esc(t.quote)}</div>
      <div class="row" style="margin-top:auto;justify-content:space-between;align-items:flex-end;gap:20px">
        <div class="col" style="gap:6px"><b style="font-size:38px">${esc(t.name)}</b><span style="font-size:28px;opacity:.7">${esc(t.meta)}</span></div>
        ${product(d, { w: ps, h: ps, r: 30, shadow: true, fill: true })}</div>`);
  },
};

const expectation: Template = {
  id: "hype-vs-real", name: "Hype vs real deal", stage: "mofu", group: "compare", inspired: [42, 99],
  why: "Calling out what the category over-promises, then showing what you actually do, builds trust fast.",
  fields: [
    { key: "headline", label: "Headline" },
    { key: "leftLabel", label: "Left label" },
    { key: "leftText", label: "Left text", kind: "long" },
    { key: "rightLabel", label: "Right label" },
    { key: "rightText", label: "Right text", kind: "long" },
  ],
  sample: {
    en: { headline: "We'd rather be honest", leftLabel: "What ads promise", leftText: "Glass skin overnight. 47 actives. Miracle.", rightLabel: "What {product} does", rightText: "Calms and repairs your barrier in about 4 weeks. That's it. That's the glow." },
    hl: { headline: "Hum seedhi baat karte hain", leftLabel: "Ads kya promise karte hain", leftText: "Raaton-raat glass skin. 47 actives. Chamatkaar.", rightLabel: "{product} kya karta hai", rightText: "Lagbhag 4 hafte mein barrier repair. Bas. Yahi asli glow hai." },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h), stack = !sq;
    const card = (lab: string, txt: string, good: boolean) => `<div class="col" style="flex:${good || !stack ? 1 : "none"};gap:20px;border-radius:30px;padding:36px;background:${good ? "#fff" : "transparent"};border:${good ? "0" : `4px dashed ${mix(B.ink, B.paper, 0.6)}`};${good ? "box-shadow:0 24px 50px -28px rgba(0,0,0,.4);" : "opacity:.75;"}">
      <span style="font-size:28px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:${good ? B.primary : B.ink}">${esc(lab)}</span>
      <span class="${good ? "fd" : "fs"}" style="font-size:${fit(txt, good ? 50 : 50, 60, 32)}px;${good ? "" : "text-decoration:line-through;text-decoration-color:#E53935;text-decoration-thickness:4px"}">${esc(txt)}</span>
      ${good ? `<div class="row" style="margin-top:auto">${product(d, { w: sq ? 160 : 200, h: sq ? 160 : 200, r: 24 })}</div>` : ""}</div>`;
    return root(d, w, h, `background:${B.paper};color:${B.ink};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;gap:${sq ? 26 : 40}px`, `
      <div class="row" style="justify-content:space-between">${logo(d, 44)}</div>
      <div class="fd" style="font-size:${fit(t.headline, sq ? 80 : 96, 24, 54)}px">${esc(t.headline)}</div>
      <div style="display:flex;flex-direction:${stack ? "column" : "row"};gap:24px;flex:1">${card(t.leftLabel, t.leftText, false)}${card(t.rightLabel, t.rightText, true)}</div>`);
  },
};

const stat: Template = {
  id: "stat-hero", name: "Big stat", stage: "mofu", group: "proof", inspired: [54, 84],
  why: "One huge number is the fastest proof there is. It stops the thumb and backs up the claim.",
  tip: "Only use a number you can prove, and say where it comes from in the small print.",
  fields: [
    { key: "stat", label: "The number" },
    { key: "claim", label: "What it means", kind: "long" },
    { key: "footnote", label: "Where the number comes from" },
  ],
  sample: {
    en: { stat: "9/10", claim: "customers said their skin felt calmer in 2 weeks", footnote: "*Survey of 214 {brand} customers, 2026. Results vary." },
    hl: { stat: "10 mein 9", claim: "customers ne kaha 2 hafte mein skin shaant lagi", footnote: "*{brand} ke 214 customers ka survey, 2026. Results alag ho sakte hain." },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h), fg = on(B.primary, B.ink);
    return root(d, w, h, `background:${B.primary};color:${fg};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column`, `
      <div class="row" style="justify-content:space-between">${logo(d, 44, fg)}</div>
      <div class="fd" style="font-size:${fitLine(t.stat, w - P.x * 2, sq ? 300 : 360, 0.62)}px;white-space:nowrap;line-height:.85;margin-top:${sq ? 40 : 80}px;letter-spacing:-.06em">${esc(t.stat)}</div>
      <div class="fd" style="font-size:${fit(t.claim, sq ? 64 : 76, 46, 44)}px;max-width:860px;margin-top:20px">${esc(t.claim)}</div>
      <div class="row" style="margin-top:auto;justify-content:space-between;align-items:flex-end;gap:30px">
        <span style="font-size:22px;opacity:.8;max-width:560px">${esc(t.footnote)}</span>${product(d, { w: sq ? 280 : 360, h: sq ? 280 : 360, r: 30, shadow: true })}</div>`);
  },
};

const whiteboard: Template = {
  id: "whiteboard-checklist", name: "Whiteboard checklist", stage: "mofu", group: "notes", inspired: [5, 13],
  why: "A marker checklist feels like a teacher explaining. It turns features into “homework done”.",
  fields: [
    { key: "title", label: "Title" },
    { key: "items", label: "Checklist", kind: "list" },
  ],
  sample: {
    en: { title: "Before you buy a serum, check:", items: "Fragrance-free?\nMade for humid weather?\nGentle enough for daily use?\nPrice you can keep buying?\nCOD + easy returns?" },
    hl: { title: "Serum lene se pehle check karo:", items: "Fragrance-free hai?\nHumid mausam ke liye bana?\nRoz use karne layak gentle?\nBaar baar khareed sako, itna price?\nCOD + easy returns?" },
  },
  render(d, w, h) {
    const P = pad(w, h), t = d.t, sq = square(w, h);
    const cols = ["#1E5BD6", "#D62828", "#138A36"];
    const it = lines(t.items).slice(0, sq ? 4 : 5).map((x, i) => `<div class="row" style="gap:24px;padding:${sq ? 10 : 16}px 0"><svg width="58" height="50" viewBox="0 0 58 50" aria-hidden="true"><path d="M4 26 L20 44 L54 4" stroke="${cols[i % 3]}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="fm" style="font-size:${sq ? 44 : 50}px;color:#1d1d1d">${esc(x)}</span></div>`).join("");
    return root(d, w, h, `background:#9C9C9C;padding:${tall(w, h) ? P.t - 60 : 30}px 30px ${tall(w, h) ? P.b - 60 : 30}px`, `
      <div class="col" style="height:100%;background:linear-gradient(135deg,#FFFFFF,#EEF1F3);border:14px solid #D9DCDF;border-radius:10px;padding:${sq ? 40 : 56}px 50px;position:relative">
        <div class="fm" style="font-size:${fit(t.title, sq ? 64 : 72, 28, 46)}px;color:#1E5BD6;border-bottom:6px solid #1E5BD6;padding-bottom:10px;align-self:flex-start">${esc(t.title)}</div>
        <div style="margin-top:${sq ? 16 : 30}px">${it}</div>
        <div class="row" style="margin-top:auto;justify-content:space-between;align-items:flex-end">
          <span class="fm" style="font-size:48px;color:#D62828;transform:rotate(-4deg)">= ${esc(d.product.name)} ✓</span>
          <div style="transform:rotate(5deg);background:#fff;padding:14px 14px 50px;box-shadow:0 14px 30px -12px rgba(0,0,0,.4)">${product(d, { w: sq ? 220 : 260, h: sq ? 220 : 260, r: 0, fill: true })}</div>
        </div>
      </div>`);
  },
};

const wrongRight: Template = {
  id: "wrong-right", name: "Wrong vs right (notebook)", stage: "mofu", group: "notes", inspired: [59, 60],
  why: "Handwritten “don't do this, do this” feels like a friend's notes, and teaches while it sells.",
  fields: [
    { key: "wrongTitle", label: "Wrong column title" },
    { key: "wrong", label: "Wrong", kind: "list" },
    { key: "rightTitle", label: "Right column title" },
    { key: "right", label: "Right", kind: "list" },
  ],
  sample: {
    en: { wrongTitle: "Wrong", wrong: "10-step routine\nScrubbing daily\nNew product every week", rightTitle: "Right", right: "3 steps, done\nGentle, every day\nOne serum: {product}" },
    hl: { wrongTitle: "Galat", wrong: "10-step routine\nRoz scrub karna\nHar hafte naya product", rightTitle: "Sahi", right: "3 steps, bas\nGentle, roz\nEk serum: {product}" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const lh = square(w, h) ? 76 : 92;
    const col = (title: string, list: string, good: boolean) => `<div class="col" style="flex:1"><div class="fh" style="font-size:72px;height:${lh * 1.5}px;color:${good ? "#138A36" : "#D62828"}">${good ? "✓" : "✗"} ${esc(title)}</div>
      ${lines(list).slice(0, sq ? 4 : 5).map((x) => `<div class="fh" style="font-size:${Math.round(lh * 0.7)}px;min-height:${lh}px;line-height:${lh}px;color:#1d2a5c;${good ? "" : "text-decoration:line-through;text-decoration-color:#D62828"}">${esc(x)}</div>`).join("")}</div>`;
    return root(d, w, h, `background:#FDFCF6;background-image:repeating-linear-gradient(transparent 0 ${lh - 2}px,#B9D3EE ${lh - 2}px ${lh}px);background-position:0 ${P.t + 6}px;padding:${P.t}px ${P.x}px ${P.b}px 150px;display:flex;flex-direction:column`, `
      <div style="position:absolute;left:110px;top:0;bottom:0;width:4px;background:#F2A0A0"></div>
      <div class="row" style="gap:40px;align-items:flex-start">${col(t.wrongTitle, t.wrong, false)}${col(t.rightTitle, t.right, true)}</div>
      <div class="row" style="margin-top:auto;justify-content:flex-end;gap:24px;align-items:center"><span class="fh" style="font-size:46px;color:${B.ink}">${esc(B.name)} ♡</span>${product(d, { w: sq ? 220 : 300, h: sq ? 220 : 300, r: 18, shadow: true, style: "transform:rotate(-4deg)" })}</div>`);
  },
};

export const mofu: Template[] = [usVsThem, receipt, venn, ingredients, whatsapp, tweet, igComments, timeline, beforeAfter, review, expectation, stat, whiteboard, wrongRight];
