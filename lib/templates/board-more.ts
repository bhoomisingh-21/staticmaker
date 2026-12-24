// More proven static formats (from studies of long-running Meta ads, 2026), written for
// protein, supplements, jewellery and coffee as well as the rest. Grouped by funnel stage.
import type { Template } from "./types";
import { avatar, br, esc, fit, fitLine, lines, logo, on, photo, product, square, tall, tick } from "./kit";
import { F, T, botPad, tint, topPad } from "./boardkit";

export const moreTofu: Template[] = [
  T({
    id: "pov-story", name: "POV one-liner", stage: "tofu", group: "letter", usesPhoto: true,
    why: "A moody photo and one 'POV' line. No offer, no shouting: it feels like a creator's post.",
    fields: [F("line", "The line")],
    en: { line: "POV: your mornings finally taste like a café" },
    hl: { line: "POV: ghar ki coffee finally café jaisi" },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#111">${photo(d, "position:absolute;inset:0;width:100%;height:100%")}
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05) 40%,rgba(0,0,0,.6))"></div>
        <div style="position:absolute;left:70px;right:70px;bottom:${botPad(w, h, 90)}px;color:#fff;font:600 ${fit(t.line, 62, 36, 40)}px/1.2 var(--f-inter,Inter),sans-serif;text-shadow:0 2px 20px rgba(0,0,0,.4)">${esc(t.line)}</div>
        <div style="position:absolute;left:70px;top:${topPad(w, h, 60)}px">${logo(d, 40, "#fff")}</div></div>`;
    },
  }),
  T({
    id: "warning-headline", name: "Warning headline", stage: "tofu", group: "letter",
    why: "A big 'WARNING' stops people, the small line makes them smile, and the proof chips keep it honest.",
    fields: [F("headline", "Headline"), F("qualifier", "Smaller line"), F("chips", "Proof chips (one per line)", "list")],
    en: { headline: "WARNING:", qualifier: "you might actually look forward to your vitamins.", chips: "No added sugar\nVegan\n60-day pack" },
    hl: { qualifier: "vitamins lene ka mann karega. sach mein.", chips: "No added sugar\nVegan\n60 din ka pack" },
    render(d, w, h) {
      const t = d.t, B = d.brand, C = lines(t.chips).slice(0, 4);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.paper};padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:space-between">
        <div><div class="fd" style="font-size:${fitLine(t.headline, w - 150, 170, 0.68)}px;color:${B.primary};line-height:.85">${esc(t.headline)}</div>
          <div class="fd" style="font-size:${fit(t.qualifier, 70, 40, 44)}px;color:${B.ink};margin-top:24px">${esc(t.qualifier)}</div></div>
        <div style="display:grid;place-items:center;flex:1;padding:20px 0">${product(d, { w: square(w, h) ? 360 : 520, h: square(w, h) ? 360 : 520, r: 24, bg: B.paper })}</div>
        <div class="row" style="gap:14px;flex-wrap:wrap">${C.map((x) => `<span style="border:3px solid ${B.ink};border-radius:999px;padding:14px 24px;font:700 30px var(--f-inter,Inter),sans-serif;color:${B.ink}">✓ ${esc(x)}</span>`).join("")}</div></div>`;
    },
  }),
  T({
    id: "problem-question", name: "Problem question", stage: "tofu", group: "letter",
    why: "A question in the buyer's own words ('bloated after every meal?') makes the right people stop.",
    fields: [F("question", "The question"), F("answer", "The answer line")],
    en: { question: "Bloated after every meal?", answer: "Two {product} a day. That's the whole routine." },
    hl: { question: "Har khaane ke baad pet phoola lagta hai?", answer: "Roz do {product}. Bas itna hi." },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${tint(B.second, 0.35)};padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;align-items:center;text-align:center;justify-content:space-between">
        <div class="fd" style="font-size:${fit(t.question, 110, 22, 64)}px;color:${B.ink}">${esc(t.question)}</div>
        ${product(d, { w: square(w, h) ? 420 : 560, h: square(w, h) ? 420 : 560, r: 30, bg: "#fff", shadow: true })}
        <div style="font:700 ${fit(t.answer, 44, 44, 30)}px/1.3 var(--f-inter,Inter),sans-serif;color:${B.ink}">${esc(t.answer)}</div></div>`;
    },
  }),
  T({
    id: "founder-note", name: "Founder's note", stage: "tofu", group: "letter",
    why: "A face and a signed note from the person who started it. People buy from people.",
    tip: "Use your real name and photo (upload it in Photo).",
    fields: [F("name", "Founder name"), F("role", "Title"), F("note", "Note", "long")],
    en: { name: "Arjun Rao", role: "Founder, {brand}", note: "I started roasting coffee in my kitchen because I couldn't find a fresh bag in India.\n\nFive years later, every bag of {product} is still roasted to order, the week you buy it." },
    hl: { note: "Maine kitchen mein coffee roast karna shuru kiya kyunki India mein fresh bag milta hi nahi tha.\n\nPaanch saal baad bhi, {product} ka har bag order pe hi roast hota hai." },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#FBF8F3;padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:center;gap:34px">
        <div class="row" style="gap:28px">${d.photo ? photo(d, "width:150px;height:150px;border-radius:50%") : avatar(t.name, 150, B.primary)}<div class="col"><b style="font:800 44px var(--f-inter,Inter),sans-serif;color:${B.ink}">${esc(t.name)}</b><span style="font-size:30px;color:#7A736B">${esc(t.role)}</span></div></div>
        <div class="fs" style="font-size:${square(w, h) ? 44 : 50}px;line-height:1.25;color:${B.ink}">${br(t.note)}</div>
        <div class="row" style="justify-content:space-between;align-items:flex-end"><span class="fh" style="font-size:80px;color:${B.primary}">${esc(String(t.name || "").split(" ")[0])}</span>${product(d, { w: 220, h: 220, r: 20, bg: "#FBF8F3" })}</div></div>`;
    },
  }),
  T({
    id: "lifestyle-quiet", name: "Quiet lifestyle shot", stage: "tofu", group: "notes", usesPhoto: true,
    why: "A beautiful photo, a small logo and four words. Premium brands win by saying less.",
    fields: [F("line", "Small line")],
    en: { line: "made to be worn every day" },
    hl: { line: "roz pehenne ke liye bana" },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#111">${photo(d, "position:absolute;inset:0;width:100%;height:100%")}
        <div style="position:absolute;left:0;right:0;bottom:${botPad(w, h, 70)}px;text-align:center;color:#fff"><div>${logo(d, 56, "#fff")}</div><div class="fs" style="font-size:44px;margin-top:10px;font-style:italic;text-shadow:0 2px 14px rgba(0,0,0,.5)">${esc(t.line)}</div></div></div>`;
    },
  }),
  T({
    id: "ugc-caption", name: "Phone photo + caption", stage: "tofu", group: "native", usesPhoto: true,
    why: "A casual phone photo with a white caption box, like a creator's post. Doesn't look like an ad.",
    fields: [F("caption", "Caption")],
    en: { caption: "my post-gym shake that actually tastes like kesar pista 😮‍💨" },
    hl: { caption: "gym ke baad ka shake jo sach mein kesar pista jaisa lagta hai 😮‍💨" },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#000">${photo(d, "position:absolute;inset:0;width:100%;height:100%")}
        <div style="position:absolute;left:8%;right:8%;top:${tall(w, h) ? 22 : 12}%;text-align:center"><span style="background:#fff;color:#111;font:700 ${fit(t.caption, 46, 50, 32)}px/1.35 var(--f-inter,Inter),sans-serif;padding:8px 18px;border-radius:12px;box-decoration-break:clone;-webkit-box-decoration-break:clone">${esc(t.caption)}</span></div></div>`;
    },
  }),
];

export const moreMofu: Template[] = [
  T({
    id: "price-compare", name: "Theirs vs ours price", stage: "mofu", group: "compare",
    why: "Two things side by side with their prices. The cheaper, better one sells itself.",
    fields: [F("them", "Their thing"), F("themPrice", "Their price"), F("us", "Yours"), F("usPrice", "Your price"), F("label", "Difference in one line")],
    en: { them: "One café latte", themPrice: "₹320", us: "A cup of {product}", usPrice: "₹22", label: "same café taste. 14× cheaper." },
    hl: { label: "wahi café taste. 14 guna sasta." },
    render(d, w, h) {
      const t = d.t, B = d.brand, sq = square(w, h);
      const side = (lab: string, pr: string, good: boolean) => `<div class="col" style="flex:1;gap:20px;align-items:center;text-align:center;padding:34px;border-radius:30px;background:${good ? "#fff" : "#EAE6E0"}">
        ${good ? product(d, { w: "100%", h: sq ? 340 : 460, r: 20 }) : `<div style="width:100%;height:${sq ? 340 : 460}px;border-radius:20px;background:#D8D2CA;display:grid;place-items:center;font-size:150px">☕</div>`}
        <span style="font:700 34px/1.2 var(--f-inter,Inter),sans-serif;color:${good ? B.ink : "#6E675F"}">${esc(lab)}</span><span class="fd" style="font-size:96px;color:${good ? B.primary : "#8B847C"};${good ? "" : "text-decoration:line-through"}">${esc(pr)}</span></div>`;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.paper};padding:${topPad(w, h, 50)}px 50px ${botPad(w, h, 50)}px;display:flex;flex-direction:column;gap:30px;justify-content:center">
        <div class="row" style="gap:24px;align-items:stretch">${side(t.them, t.themPrice, false)}${side(t.us, t.usPrice, true)}</div>
        <div class="fd" style="font-size:${fit(t.label, 64, 30, 40)}px;color:${B.ink};text-align:center">${esc(t.label)}</div></div>`;
    },
  }),
  T({
    id: "expert-quote", name: "Expert quote", stage: "mofu", group: "proof",
    why: "A named expert, their title and one sentence. Authority in a single glance.",
    tip: "Only quote a real expert who has agreed to it.",
    fields: [F("name", "Expert name"), F("title", "Their title"), F("quote", "Quote", "long")],
    en: { name: "Dr. Meera Iyer", title: "Sports nutritionist, Mumbai", quote: "Most Indians eat half the protein they need. A clean whey like {product} is the easiest way to close that gap." },
    hl: { quote: "Zyaadatar Indians ko jitna protein chahiye uska aadha khaate hain. {product} jaisa clean whey sabse aasaan tareeka hai." },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.ink};color:#fff;padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:center;gap:40px">
        <div class="row" style="gap:28px">${avatar(t.name, 140, B.second)}<div class="col"><b style="font:800 44px var(--f-inter,Inter),sans-serif">${esc(t.name)}</b><span style="font-size:30px;opacity:.75">${esc(t.title)}</span></div></div>
        <div class="fs" style="font-size:${fit(t.quote, 66, 80, 46)}px;line-height:1.15">“${esc(t.quote)}”</div>
        <div class="row" style="justify-content:space-between;align-items:center">${logo(d, 44, "#fff")}${product(d, { w: 220, h: 220, r: 20 })}</div></div>`;
    },
  }),
  T({
    id: "benefit-checklist", name: "Benefit checklist", stage: "mofu", group: "compare",
    why: "Product big, four ticks next to it. Everything they need to know in five seconds.",
    fields: [F("title", "Title"), F("ticks", "Benefits (one per line)", "list")],
    en: { title: "Two gummies a day for", ticks: "Better digestion\nLess bloating\nSteady energy\nNo added sugar" },
    hl: { title: "Roz do gummies, aur", ticks: "Better digestion\nPet halka\nSteady energy\nNo added sugar" },
    render(d, w, h) {
      const t = d.t, B = d.brand, L = lines(t.ticks).slice(0, 5), sq = square(w, h);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:linear-gradient(160deg,#fff,${tint(B.second, 0.4)});padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:${sq ? "row" : "column"};gap:40px;align-items:center;justify-content:center">
        ${product(d, { w: sq ? 440 : 640, h: sq ? 600 : 620, r: 30, bg: "#fff", shadow: true })}
        <div class="col" style="gap:22px;flex:1"><div class="fd" style="font-size:${fit(t.title, 64, 26, 40)}px;color:${B.ink}">${esc(t.title)}</div>
          ${L.map((x) => `<div class="row" style="gap:18px;font:700 38px var(--f-inter,Inter),sans-serif;color:${B.ink}">${tick(B.primary, 50)}${esc(x)}</div>`).join("")}</div></div>`;
    },
  }),
  T({
    id: "chart-card", name: "Simple chart", stage: "mofu", group: "proof",
    why: "One finding, one bar chart. Numbers people can see beat claims they have to trust.",
    tip: "Use real, checkable numbers and say where they come from.",
    fields: [F("title", "Finding (headline)"), F("bars", "Bars (label | value)", "list"), F("unit", "Unit"), F("source", "Source line")],
    en: { title: "More protein than your breakfast", bars: "2 boiled eggs | 12\n100g paneer | 18\n1 scoop {product} | 25", unit: "g protein", source: "Values per serving, from nutrition labels." },
    hl: { title: "Tumhare breakfast se zyada protein" },
    render(d, w, h) {
      const t = d.t, B = d.brand, R = lines(t.bars).slice(0, 5).map((x) => x.split("|").map((y) => y.trim()));
      const max = Math.max(1, ...R.map(([, v]) => Number(v) || 0));
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#fff;padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;justify-content:center;gap:34px">
        <div class="fd" style="font-size:${fit(t.title, 70, 32, 44)}px;color:${B.ink}">${esc(t.title)}</div>
        ${R.map(([l, v], i) => { const last = i === R.length - 1; return `<div class="col" style="gap:10px"><span style="font:600 32px var(--f-inter,Inter),sans-serif;color:${B.ink}">${esc(l)}</span><div class="row" style="gap:18px"><div style="height:70px;width:${Math.round(((Number(v) || 0) / max) * 70)}%;border-radius:14px;background:${last ? B.primary : "#E3DFD9"}"></div><b class="fd" style="font-size:52px;color:${last ? B.primary : "#8B847C"}">${esc(v || "")}${esc(t.unit ? " " + t.unit.split(" ")[0] : "")}</b></div></div>`; }).join("")}
        <div class="row" style="justify-content:space-between;align-items:flex-end"><span style="font-size:24px;color:#8B847C;max-width:60%">${esc(t.source)}</span>${product(d, { w: 190, h: 190, r: 20 })}</div></div>`;
    },
  }),
  T({
    id: "tip-card", name: "Quick tip / 101", stage: "mofu", group: "letter",
    why: "Teach one useful thing. People save tips, and they remember who taught them.",
    fields: [F("tag", "Label"), F("title", "Title"), F("tip", "The tip", "long")],
    en: { tag: "COFFEE 101", title: "Why your coffee tastes bitter", tip: "1. Water too hot: let it rest 30 seconds after boiling.\n2. Beans too old: coffee is best within 4 weeks of roasting.\n3. Grind too fine for your brew." },
    hl: { title: "Tumhari coffee kadwi kyun lagti hai", tip: "1. Paani bahut garam: ubaal ke 30 second ruko.\n2. Purane beans: roast ke 4 hafte ke andar best.\n3. Grind bahut fine." },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${tint(B.primary, 0.9)};padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;gap:30px;justify-content:center">
        <span style="align-self:flex-start;background:${B.primary};color:${on(B.primary)};font:900 30px var(--f-archivo,Archivo),sans-serif;padding:12px 22px;border-radius:999px;letter-spacing:.06em">${esc(t.tag)}</span>
        <div class="fd" style="font-size:${fit(t.title, 80, 28, 48)}px;color:${B.ink}">${esc(t.title)}</div>
        <div style="font:500 ${square(w, h) ? 36 : 40}px/1.45 var(--f-inter,Inter),sans-serif;color:${B.ink}">${br(t.tip)}</div>
        <div class="row" style="justify-content:space-between;align-items:flex-end"><span style="font:700 28px var(--f-inter,Inter),sans-serif;color:${B.ink};opacity:.7">save this for later ↗</span>${product(d, { w: 200, h: 200, r: 20 })}</div></div>`;
    },
  }),
  T({
    id: "ranking-list", name: "Top-3 ranking", stage: "mofu", group: "proof",
    why: "A ranked list with you at #1 answers 'which one should I buy?' before they ask.",
    tip: "Only claim a ranking that's true (e.g. your own bestsellers).",
    fields: [F("title", "Title"), F("items", "Ranked items (one per line, yours first)", "list"), F("source", "Based on")],
    en: { title: "Most-gifted this season", items: "{product}\nPearl drop earrings\nGold-tone layered chain", source: "Our bestsellers, Nov–Dec" },
    hl: { title: "Is season sabse zyada gift hua" },
    render(d, w, h) {
      const t = d.t, B = d.brand, L = lines(t.items).slice(0, 3);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.ink};color:#fff;padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;gap:26px;justify-content:center">
        <div class="fd" style="font-size:${fit(t.title, 78, 26, 48)}px">${esc(t.title)}</div>
        ${L.map((x, i) => `<div class="row" style="gap:26px;background:${i === 0 ? "#fff" : "rgba(255,255,255,.08)"};color:${i === 0 ? B.ink : "#fff"};border-radius:26px;padding:${i === 0 ? 26 : 22}px 30px">
          <span class="fd" style="font-size:${i === 0 ? 90 : 60}px;color:${i === 0 ? B.primary : "rgba(255,255,255,.5)"}">#${i + 1}</span>${i === 0 ? product(d, { w: 170, h: 170, r: 18 }) : ""}<span style="font:700 ${i === 0 ? 42 : 34}px/1.2 var(--f-inter,Inter),sans-serif">${esc(x)}</span></div>`).join("")}
        <span style="font-size:24px;opacity:.6">${esc(t.source)}</span></div>`;
    },
  }),
  T({
    id: "guide-cover", name: "Free guide cover", stage: "mofu", group: "letter",
    why: "A guide's cover with a clear title. People trade an email for something useful, then buy later.",
    fields: [F("kicker", "Small label"), F("title", "Guide title"), F("cta", "Button")],
    en: { kicker: "FREE GUIDE", title: "The Desi Protein Guide: 30 vegetarian meals with 25g+ protein", cta: "Download free →" },
    hl: { title: "Desi Protein Guide: 30 veg meals, har ek mein 25g+ protein", cta: "Free download →" },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${tint(B.second, 0.5)};padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px">
        <div style="width:${square(w, h) ? 64 : 78}%;aspect-ratio:3/4;background:${B.primary};color:${on(B.primary)};border-radius:10px 24px 24px 10px;padding:50px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:inset 22px 0 0 rgba(0,0,0,.15),0 40px 60px -30px rgba(0,0,0,.5);transform:rotate(-3deg)">
          <span style="font:900 26px var(--f-archivo,Archivo),sans-serif;letter-spacing:.12em">${esc(t.kicker)}</span>
          <div class="fd" style="font-size:${fit(t.title, 68, 40, 40)}px;line-height:1.02">${esc(t.title)}</div>
          <div class="row" style="justify-content:space-between;align-items:flex-end">${logo(d, 40, on(B.primary))}${product(d, { w: 150, h: 150, r: 16 })}</div></div>
        <span style="background:${B.ink};color:#fff;border-radius:999px;padding:24px 48px;font:800 36px var(--f-inter,Inter),sans-serif">${esc(t.cta)}</span></div>`;
    },
  }),
];

export const moreBofu: Template[] = [
  T({
    id: "big-discount", name: "Big discount", stage: "bofu", group: "offer",
    why: "The discount in the biggest type on the ad. For people who already want it, that's all it takes.",
    fields: [F("off", "Discount"), F("line", "Line under it"), F("cta", "Button")],
    en: { off: "{off}% OFF", line: "{product} · till Sunday", cta: "Shop the sale" },
    hl: { line: "{product} · Sunday tak", cta: "Sale dekho" },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.ink};color:#fff;padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center">
        <div class="fd" style="font-size:${tall(w, h) ? 250 : 210}px;line-height:.85;color:${B.second}">${esc(t.off)}</div>
        ${product(d, { w: square(w, h) ? 420 : 560, h: square(w, h) ? 420 : 560, r: 30, fill: true })}
        <div class="col" style="gap:24px;align-items:center"><span style="font:700 40px var(--f-inter,Inter),sans-serif">${esc(t.line)}</span><span style="background:${B.second};color:${on(B.second)};border-radius:999px;padding:22px 46px;font:800 36px var(--f-inter,Inter),sans-serif">${esc(t.cta)}</span></div></div>`;
    },
  }),
  T({
    id: "huge-price", name: "One huge price", stage: "bofu", group: "offer",
    why: "A single big price and the product. When the price is the surprise, show nothing else.",
    fields: [F("price", "Price"), F("line", "Line under it")],
    en: { price: "{price}", line: "for 25 cups of fresh {product}" },
    hl: { line: "fresh {product} ke 25 cups" },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.paper};padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:space-between">
        ${logo(d, 44)}
        <div class="row" style="gap:30px;align-items:center;justify-content:space-between">${product(d, { w: square(w, h) ? 420 : 460, h: square(w, h) ? 520 : 680, r: 0, bg: B.paper })}<div class="fd" style="font-size:${tall(w, h) ? 200 : 190}px;color:${B.ink};line-height:.8">${esc(t.price)}</div></div>
        <div style="font:600 42px var(--f-inter,Inter),sans-serif;color:${B.ink};border-top:4px solid ${B.ink};padding-top:20px">${esc(t.line)}</div></div>`;
    },
  }),
  T({
    id: "free-gift", name: "Free gift with order", stage: "bofu", group: "offer",
    why: "'Free' is the strongest word in an ad. Say exactly what they get and what it's worth.",
    tip: "State the real value of the gift and any minimum order.",
    fields: [F("headline", "Headline"), F("gift", "The gift"), F("value", "Its value"), F("terms", "Terms")],
    en: { headline: "FREE with every order", gift: "Travel tin + 10 gummies", value: "worth ₹299", terms: "On orders above ₹999 · till stocks last" },
    hl: { headline: "Har order ke saath FREE", terms: "₹999 se upar ke order pe · stock rehne tak" },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:linear-gradient(160deg,${tint(B.primary, 0.85)},${tint(B.second, 0.4)});padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center">
        <div class="fd" style="font-size:${fit(t.headline, 96, 22, 56)}px;color:${B.ink}">${esc(t.headline)}</div>
        <div style="position:relative">${product(d, { w: square(w, h) ? 420 : 520, h: square(w, h) ? 420 : 520, r: 30, bg: "#fff", shadow: true })}
          <div style="position:absolute;right:-60px;top:-40px;width:220px;height:220px;border-radius:50%;background:#D62828;color:#fff;display:grid;place-items:center;text-align:center;font:900 46px/1 var(--f-archivo,Archivo),sans-serif;transform:rotate(12deg);box-shadow:0 12px 30px rgba(0,0,0,.25)">🎁<br>FREE</div></div>
        <div class="col" style="gap:10px"><span class="fd" style="font-size:54px;color:${B.ink}">${esc(t.gift)}</span><span style="font:700 34px var(--f-inter,Inter),sans-serif;color:${B.primary}">${esc(t.value)}</span><span style="font-size:24px;color:#6E675F">${esc(t.terms)}</span></div></div>`;
    },
  }),
  T({
    id: "new-drop", name: "New drop", stage: "bofu", group: "offer",
    why: "One word, 'NEW', a hero shot and how many were made. Launches create their own urgency.",
    tip: "Only say 'limited' if it really is.",
    fields: [F("word", "Big word"), F("name", "Product line"), F("scarcity", "Scarcity line"), F("date", "Drop date")],
    en: { word: "NEW", name: "{product}", scarcity: "Only 500 made", date: "Drops Friday, 8 PM" },
    hl: { scarcity: "Sirf 500 bane hain", date: "Friday, 8 PM" },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#0D0D0D;color:#fff">
        ${product(d, { w: "100%", h: "100%", r: 0, fill: true, style: "position:absolute;inset:0" })}
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55),transparent 35%,transparent 60%,rgba(0,0,0,.7))"></div>
        <div class="fd" style="position:absolute;left:60px;top:${topPad(w, h, 50)}px;font-size:${tall(w, h) ? 260 : 220}px;line-height:.8;color:#fff;mix-blend-mode:overlay">${esc(t.word)}</div>
        <div class="fd" style="position:absolute;left:60px;top:${topPad(w, h, 50)}px;font-size:${tall(w, h) ? 260 : 220}px;line-height:.8;-webkit-text-stroke:3px #fff;color:transparent">${esc(t.word)}</div>
        <div style="position:absolute;left:60px;right:60px;bottom:${botPad(w, h, 60)}px" class="row"><div class="col" style="gap:10px;flex:1"><span class="fd" style="font-size:${fit(t.name, 60, 24, 40)}px">${esc(t.name)}</span><span style="font:600 32px var(--f-inter,Inter),sans-serif;opacity:.85">${esc(t.date)}</span></div>
          <span style="background:${B.second};color:${on(B.second)};border-radius:999px;padding:18px 30px;font:800 30px var(--f-inter,Inter),sans-serif">${esc(t.scarcity)}</span></div></div>`;
    },
  }),
  T({
    id: "where-to-buy", name: "Now available at", stage: "bofu", group: "offer",
    why: "Showing where to buy (quick commerce, marketplaces, your site) removes the last 'where do I get it?'.",
    tip: "List only places you really sell. Don't use other companies' logos.",
    fields: [F("headline", "Headline"), F("places", "Where to buy (one per line)", "list"), F("note", "Small line")],
    en: { headline: "Now in 10 minutes.", places: "Blinkit\nZepto\nAmazon\n{site}", note: "Search '{product}'" },
    hl: { headline: "Ab 10 minute mein.", note: "'{product}' search karo" },
    render(d, w, h) {
      const t = d.t, B = d.brand, P = lines(t.places).slice(0, 4);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#FFFFFF;padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:space-between">
        <div class="fd" style="font-size:${fit(t.headline, 100, 20, 60)}px;color:${B.ink}">${esc(t.headline)}</div>
        <div style="display:grid;place-items:center;flex:1">${product(d, { w: square(w, h) ? 400 : 540, h: square(w, h) ? 400 : 540, r: 30, bg: "#F5F3EF" })}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">${P.map((x) => `<span style="border:3px solid ${B.ink};border-radius:20px;padding:20px;text-align:center;font:800 36px var(--f-inter,Inter),sans-serif;color:${B.ink}">${esc(x)}</span>`).join("")}</div>
        <div style="font:600 28px var(--f-inter,Inter),sans-serif;color:#7A736B;margin-top:16px;text-align:center">${esc(t.note)}</div></div>`;
    },
  }),
  T({
    id: "festive-sale", name: "Festive sale", stage: "bofu", group: "offer",
    why: "A festival gives people a reason to buy now, and a reason to buy for someone else.",
    fields: [F("festival", "Festival"), F("offer", "Offer"), F("line", "Line under it"), F("dates", "Dates")],
    en: { festival: "Diwali Sale", offer: "{off}% OFF", line: "on {product} · gift-wrapped free", dates: "Till 2 Nov" },
    hl: { line: "{product} pe · free gift-wrap", dates: "2 Nov tak" },
    render(d, w, h) {
      const t = d.t;
      const diya = `<span style="font-size:64px">🪔</span>`;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:radial-gradient(circle at 50% 40%,#7A1E2B,#2E0A12);color:#F7D37A;padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;border:18px solid #C9A227">
        <div class="row" style="gap:20px">${diya}<span class="fs" style="font-size:${fit(t.festival, 90, 14, 60)}px;font-style:italic">${esc(t.festival)}</span>${diya}</div>
        ${product(d, { w: square(w, h) ? 400 : 520, h: square(w, h) ? 400 : 520, r: 300, fill: true, style: "border:8px solid #C9A227" })}
        <div class="col" style="gap:12px;align-items:center"><span class="fd" style="font-size:120px;color:#FFE9A8">${esc(t.offer)}</span><span style="font:600 36px var(--f-inter,Inter),sans-serif;color:#fff">${esc(t.line)}</span><span style="font:700 28px var(--f-inter,Inter),sans-serif">${esc(t.dates)}</span></div></div>`;
    },
  }),
  T({
    id: "gift-guide", name: "Gift guide", stage: "bofu", group: "offer",
    why: "'Gift for her / him / mom' turns one product into an answer for a shopper's problem.",
    fields: [F("title", "Title"), F("rows", "Who it's for | why (one per line)", "list"), F("cta", "Button")],
    en: { title: "The gift guide", rows: "For the coffee snob | single-origin, roasted to order\nFor your boss | looks expensive, isn't\nFor yourself | you deserve better mornings", cta: "Gift {product} · {price}" },
    hl: { title: "Gift guide", rows: "Coffee snob ke liye | single-origin, fresh roast\nBoss ke liye | mehenga dikhta hai, hai nahi\nKhud ke liye | achhi subah deserve karte ho" },
    render(d, w, h) {
      const t = d.t, B = d.brand, R = lines(t.rows).slice(0, 3).map((x) => x.split("|").map((y) => y.trim()));
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.paper};padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;gap:26px;justify-content:center">
        <div class="row" style="justify-content:space-between;align-items:center"><span class="fs" style="font-size:90px;color:${B.ink};font-style:italic">${esc(t.title)}</span><span style="font-size:80px">🎁</span></div>
        ${R.map(([a, b]) => `<div class="row" style="gap:24px;background:#fff;border-radius:24px;padding:24px 28px">${product(d, { w: 130, h: 130, r: 16 })}<div class="col" style="gap:6px"><b style="font:800 36px var(--f-inter,Inter),sans-serif;color:${B.ink}">${esc(a)}</b><span style="font-size:28px;color:#6E675F">${esc(b || "")}</span></div></div>`).join("")}
        <span style="align-self:center;background:${B.ink};color:#fff;border-radius:999px;padding:22px 44px;font:800 34px var(--f-inter,Inter),sans-serif">${esc(t.cta)}</span></div>`;
    },
  }),
];

