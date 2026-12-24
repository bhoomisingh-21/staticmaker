// TOFU: stop the scroll, name the problem or the audience. Product small or absent.
import type { Template } from "./types";
import { arrow, br, esc, fit, fitLine, lines, logo, marks, mix, on, pad, photo, pill, product, root, search, square, tall } from "./kit";

const searchBox: Template = {
  id: "search-autocomplete", name: "Search autocomplete", stage: "tofu", group: "native", inspired: [6],
  why: "Everyone knows a search bar. Showing the exact questions your buyers type makes them feel seen in one glance.",
  fields: [
    { key: "query", label: "What they start typing" },
    { key: "suggestions", label: "Suggestions", kind: "list", hint: "One per line. Start each with the typed words." },
    { key: "headline", label: "Line under the search" },
    { key: "cta", label: "Button" },
  ],
  sample: {
    en: { query: "why does my skin look", suggestions: "why does my skin look dull\nwhy does my skin look tired after work\nwhy does my skin look oily by 3pm\nwhy does my skin look worse in summer\nwhy does my skin look patchy", headline: "Same question. One answer: {product}.", cta: "See how it works" },
    hl: { query: "skin itni dull kyun", suggestions: "skin itni dull kyun lagti hai\nskin itni dull kyun hai office ke baad\nskin itni oily kyun ho jaati hai\nskin itni dull kyun summer mein\nskin itni patchy kyun hai", headline: "Sabka ek hi sawaal. Jawaab: {product}.", cta: "Dekho kaise" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, q = t.query || "";
    const n = square(w, h) ? 3 : tall(w, h) ? 5 : 4;
    const sug = lines(t.suggestions).slice(0, n).map((s) => {
      const low = s.toLowerCase(), qq = q.toLowerCase().trim();
      const body = qq && low.startsWith(qq) ? `${esc(s.slice(0, qq.length))}<b>${esc(s.slice(qq.length))}</b>` : `<b>${esc(s)}</b>`;
      return `<div class="row" style="gap:26px;padding:20px 34px;font-size:37px;color:#202124">${search("#9aa0a6", 32)}<span style="font-weight:400">${body}</span></div>`;
    }).join("");
    const panelH = square(w, h) ? 330 : 400;
    return root(d, w, h, `background:#fff;padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;gap:${square(w, h) ? 30 : 46}px`, `
      <div class="row" style="justify-content:space-between">${logo(d, 52)}<span class="fi" style="font-size:26px;color:#5f6368">${esc(B.site || "")}</span></div>
      <div style="border-radius:44px;box-shadow:0 2px 10px rgba(32,33,36,.22);border:1px solid #dfe1e5;overflow:hidden;background:#fff">
        <div class="row" style="gap:26px;padding:30px 34px;border-bottom:1px solid #e8eaed;font-size:40px;color:#202124">${search("#5f6368", 36)}<span>${esc(q)}<span style="display:inline-block;width:3px;height:44px;background:#1a73e8;vertical-align:-8px;margin-left:4px"></span></span></div>
        <div style="padding:12px 0 18px">${sug}</div>
      </div>
      <div style="margin-top:auto;background:${B.primary};border-radius:40px;padding:44px;display:flex;gap:36px;align-items:center;min-height:${panelH}px">
        <div class="col" style="flex:1;gap:28px">
          <div class="fd" style="font-size:${fit(t.headline, 74, 36, 44)}px;color:${on(B.primary, B.ink)}">${esc(t.headline)}</div>
          <div>${pill(t.cta, on(B.primary, B.ink), B.primary, 30)}</div>
        </div>
        ${product(d, { w: panelH - 88, h: panelH - 88, r: 30, shadow: true })}
      </div>`);
  },
};

const aiChat: Template = {
  id: "ai-chat", name: "AI chat answer", stage: "tofu", group: "native", inspired: [88],
  why: "People ask AI what to buy now. An answer screen feels like advice, not an ad.",
  tip: "Only list benefits that are true for your product.",
  fields: [
    { key: "question", label: "The question", kind: "long" },
    { key: "answer", label: "Answer (first line)", kind: "long" },
    { key: "points", label: "Reasons", kind: "list", hint: "Start with the key words, e.g. No white cast: …" },
  ],
  sample: {
    en: { question: "Which sunscreen won't leave a white cast on Indian skin and won't feel sticky?", answer: "Look for a light gel with SPF 50 and PA++++. A popular pick is {product} by {brand}:", points: "No white cast: blends into medium and deep skin tones\nGel texture: sits well under makeup, no grease by noon\nSPF 50 PA++++: made for Indian summers" },
    hl: { question: "Indian skin ke liye aisa sunscreen batao jo white cast na chhode aur sticky na ho?", answer: "SPF 50, PA++++ wala light gel dekho. Ek popular option hai {brand} ka {product}:", points: "No white cast: medium aur deep skin pe bhi blend ho jaata hai\nGel texture: makeup ke neeche smooth, dopahar tak oily nahi\nSPF 50 PA++++: Indian garmi ke liye bana" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t;
    const pts = lines(t.points).slice(0, square(w, h) ? 2 : 3).map((p) => {
      const i = p.indexOf(":");
      return `<li style="margin:0 0 18px">${i > 0 ? `<b>${esc(p.slice(0, i))}:</b>${esc(p.slice(i + 1))}` : esc(p)}</li>`;
    }).join("");
    const card = square(w, h) ? 150 : 190;
    return root(d, w, h, `background:#fff;padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;gap:34px;font-size:36px;color:#0d0d0d`, `
      <div class="row" style="justify-content:space-between;color:#5d5d5d;font-size:28px;font-weight:600"><span>New chat</span><span style="font-size:40px;line-height:0">···</span></div>
      <div style="align-self:flex-end;max-width:82%;background:#F1F1F1;border-radius:40px;padding:28px 36px;font-size:${fit(t.question, 38, 90, 30)}px;line-height:1.35">${esc(t.question)}</div>
      <div class="row" style="gap:24px;align-items:flex-start">
        <span style="width:58px;height:58px;border-radius:50%;border:2px solid #e5e5e5;display:grid;place-items:center;flex:none"><svg width="30" height="30" viewBox="0 0 24 24"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" fill="#0d0d0d"/></svg></span>
        <div style="flex:1;line-height:1.42;font-size:${square(w, h) ? 32 : 35}px">
          <p style="margin:0 0 22px">${esc(t.answer).replace(esc(d.product.name), `<b>${esc(d.product.name)}</b>`)}</p>
          <ul style="margin:0 0 22px;padding-left:38px">${pts}</ul>
          <div class="row" style="gap:24px;border:1.5px solid #e5e5e5;border-radius:28px;padding:18px;margin-top:6px">
            ${product(d, { w: card, h: card, r: 20 })}
            <div class="col" style="gap:8px;min-width:0"><b style="font-size:34px">${esc(d.product.name)}</b><span style="color:#5d5d5d;font-size:28px">${esc(B.site || B.name)}${d.product.price ? " · ₹" + Math.round(d.product.price).toLocaleString("en-IN") : ""}</span></div>
          </div>
        </div>
      </div>
      <div style="margin-top:auto;border:1.5px solid #e5e5e5;border-radius:999px;padding:24px 34px;color:#8f8f8f;font-size:30px">Ask anything</div>`);
  },
};

const sticky: Template = {
  id: "sticky-note", name: "Sticky-note callout", stage: "tofu", group: "notes", inspired: [9],
  why: "A handwritten note reads like a person talking, and calling out your exact audience makes the right people stop.",
  fields: [
    { key: "note", label: "Note", kind: "long", hint: "Name the audience: “We're looking for…”" },
    { key: "small", label: "Small line under the note" },
  ],
  sample: {
    en: { note: "We're looking for women who've tried 5 sunscreens and hated all of them.", small: "You're who we made {product} for." },
    hl: { note: "Wanted: woh log jinhone 5 sunscreen try kiye aur sab se pareshaan ho gaye.", small: "{product} aapke liye hi bana hai." },
  },
  render(d, w, h) {
    const B = d.brand, t = d.t, T = tall(w, h), sq = square(w, h);
    const noteW = sq ? 600 : 760, noteH = sq ? 600 : 700;
    const fs = fit(t.note, sq ? 66 : 80, 60, 44);
    const note = `<div style="position:absolute;left:${sq ? 70 : (w - noteW) / 2}px;top:${T ? 280 : sq ? 170 : 110}px;width:${noteW}px;height:${noteH}px;background:#FFE45C;transform:rotate(-3deg);box-shadow:0 30px 50px -24px rgba(0,0,0,.45);padding:70px 56px;z-index:2">
        <div style="position:absolute;top:-26px;left:50%;width:200px;height:56px;margin-left:-100px;background:rgba(255,255,255,.55);transform:rotate(2deg)"></div>
        <div class="fm" style="font-size:${fs}px;color:#1d1a16">${esc(t.note)}</div></div>`;
    const prodSize = sq ? 440 : 450;
    return root(d, w, h, `background:${B.primary}`, `
      <div style="position:absolute;inset:0;background:radial-gradient(circle at 70% 80%,${mix(B.primary, "#ffffff", 0.25)},transparent 60%)"></div>
      ${note}
      <div style="position:absolute;right:${sq ? 50 : 80}px;bottom:${T ? 360 : sq ? 120 : 130}px;transform:rotate(4deg);z-index:1">${product(d, { w: prodSize, h: prodSize, r: 36, shadow: true })}</div>
      <div class="fh" style="position:absolute;left:${sq ? 80 : 90}px;bottom:${T ? 330 : sq ? 56 : 64}px;max-width:${sq ? 420 : 400}px;font-size:46px;color:${on(B.primary, B.ink)};z-index:3">${esc(t.small)}</div>
      <div style="position:absolute;left:${sq ? 70 : 90}px;top:${T ? 200 : 50}px;z-index:3">${logo(d, 46, on(B.primary, B.ink))}</div>`);
  },
};

const notesApp: Template = {
  id: "notes-app", name: "Notes-app confession", stage: "tofu", group: "native", inspired: [11],
  why: "A phone note feels private and honest. People read confessions to the end.",
  fields: [
    { key: "date", label: "Date line" },
    { key: "title", label: "Note title" },
    { key: "body", label: "Note text", kind: "long" },
  ],
  sample: {
    en: { date: "Today at 11:42 PM", title: "Things I stopped doing this year", body: "Buying 6 serums and finishing none.\nSkipping sunscreen because it felt sticky.\nSaying \"it's just my skin type\".\n\nStarted {product}. Week 3, and my mirror is nicer to me." },
    hl: { date: "Aaj, 11:42 PM", title: "Is saal maine yeh sab chhod diya", body: "6 serum khareedna aur ek bhi khatam na karna.\nSunscreen skip karna kyunki sticky lagta tha.\n\"Meri skin hi aisi hai\" bolna.\n\n{product} shuru kiya. 3 hafte ho gaye, mirror ab dost lagta hai." },
  },
  render(d, w, h) {
    const P = pad(w, h), t = d.t, sq = square(w, h);
    const ph = sq ? 300 : tall(w, h) ? 560 : 420;
    return root(d, w, h, `background:#fff;padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;color:#1c1c1e`, `
      <div class="row" style="justify-content:space-between;color:#E5A600;font-size:36px;font-weight:500;margin-bottom:26px"><span>‹ Notes</span><span style="letter-spacing:6px">⬆︎ ···</span></div>
      <div style="text-align:center;color:#8e8e93;font-size:26px;margin-bottom:26px">${esc(t.date)}</div>
      <div style="font-weight:800;font-size:${fit(t.title, 62, 34, 44)}px;margin-bottom:28px;letter-spacing:-.01em">${esc(t.title)}</div>
      <div style="font-size:${fit(t.body, 38, 200, 30)}px;line-height:1.45">${br(t.body)}</div>
      <div style="margin-top:auto;padding-top:30px">${product(d, { w: "100%", h: ph, r: 24, fill: true })}</div>`);
  },
};

const missing: Template = {
  id: "missing-poster", name: "“Missing” poster", stage: "tofu", group: "notes", inspired: [101, 108],
  why: "A lost-poster format is instantly readable and a little funny, so it earns a second look.",
  fields: [
    { key: "title", label: "Big word" },
    { key: "caption", label: "What's missing" },
    { key: "details", label: "Details", kind: "list" },
    { key: "tabs", label: "Tear-off tab text" },
  ],
  sample: {
    en: { title: "MISSING", caption: "My glow. Last seen before the 9-to-5.", details: "Answers to: \"you look fresh today\"\nLast seen: around 2019\nIf found, it's probably using {product}", tabs: "{site}" },
    hl: { title: "GUMSHUDA", caption: "Meri glow. Aakhri baar 9-to-5 se pehle dekhi gayi.", details: "Pehchaan: \"aaj fresh lag rahi ho\"\nAakhri baar: 2019 ke aas-paas\nMile toh {product} ke paas hogi", tabs: "{site}" },
  },
  render(d, w, h) {
    const B = d.brand, t = d.t, sq = square(w, h), T = tall(w, h);
    const pw = sq ? 700 : 800, top = T ? 240 : sq ? 50 : 70, ph = sq ? 950 : T ? 1350 : 1180;
    const tabs = Array.from({ length: 7 }, () => `<div style="flex:1;border-left:2px dashed #999;display:grid;place-items:center"><span class="fi" style="writing-mode:vertical-rl;transform:rotate(180deg);font-size:20px;font-weight:600;color:#333">${esc(t.tabs)}</span></div>`).join("");
    return root(d, w, h, `background:${mix(B.primary, "#000000", 0.08)}`, `
      <div style="position:absolute;inset:0;background-image:linear-gradient(rgba(0,0,0,.06) 2px,transparent 2px),linear-gradient(90deg,rgba(0,0,0,.06) 2px,transparent 2px);background-size:180px 90px"></div>
      <div class="col" style="position:absolute;left:${(w - pw) / 2}px;top:${top}px;width:${pw}px;height:${ph}px;background:#F6F2E7;transform:rotate(-1.5deg);box-shadow:0 30px 60px -30px rgba(0,0,0,.6);padding:50px 56px 0;align-items:center">
        <div class="fd" style="font-size:${fitLine(t.title, pw - 112, sq ? 130 : 160, 0.68)}px;color:#C81E1E;letter-spacing:.02em;white-space:nowrap">${esc(t.title)}</div>
        ${product(d, { w: pw - 160, h: sq ? 330 : T ? 520 : 440, r: 6, fill: true, style: "margin-top:26px;filter:grayscale(.25) contrast(1.05);border:8px solid #fff" })}
        <div class="fd" style="font-size:${fit(t.caption, 54, 40, 38)}px;text-align:center;margin-top:28px;line-height:1.05">${esc(t.caption)}</div>
        <div class="fc" style="font-size:${sq ? 27 : 30}px;line-height:1.45;margin-top:20px;text-align:center;color:#333">${lines(t.details).slice(0, 3).map(esc).join("<br>")}</div>
        <div class="row" style="margin-top:auto;width:calc(100% + 112px);height:${sq ? 130 : 170}px;border-top:2px dashed #999;align-items:stretch">${tabs}</div>
      </div>
      <div style="position:absolute;left:${(w - pw) / 2 + 20}px;top:${top - 18}px;width:120px;height:44px;background:rgba(255,255,255,.6);transform:rotate(-30deg)"></div>
      <div style="position:absolute;left:${(w + pw) / 2 - 130}px;top:${top - 10}px;width:120px;height:44px;background:rgba(255,255,255,.6);transform:rotate(28deg)"></div>`);
  },
};

const advertorial: Template = {
  id: "advertorial", name: "Advertorial article", stage: "tofu", group: "letter", inspired: [29, 114, 142],
  why: "A news-style headline promises a story, not a sales pitch, and pulls in people who ignore ads.",
  tip: "Use your own brand's blog or magazine name. Never use a real newspaper's name or logo.",
  usesPhoto: true,
  fields: [
    { key: "outlet", label: "Your blog or magazine name" },
    { key: "tag", label: "Section tag" },
    { key: "headline", label: "Headline", kind: "long" },
    { key: "dek", label: "Sub-headline", kind: "long" },
    { key: "byline", label: "Byline" },
  ],
  sample: {
    en: { outlet: "The {brand} Journal", tag: "SKIN", headline: "Why women in Bengaluru are quietly switching to a 3-step routine", dek: "Less product, better skin. How one Indian brand built its whole range around that idea.", byline: "By the {brand} team · 4 min read" },
    hl: { outlet: "The {brand} Journal", tag: "SKIN", headline: "Bengaluru ki ladkiyan chupchaap 3-step routine pe kyun shift ho rahi hain", dek: "Kam products, behtar skin. Ek Indian brand ne poori range isi soch pe banayi.", byline: "{brand} team · 4 min read" },
  },
  render(d, w, h) {
    const P = pad(w, h), t = d.t, sq = square(w, h);
    return root(d, w, h, `background:#fff;padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;gap:${sq ? 22 : 30}px`, `
      <div class="row" style="justify-content:space-between;border-bottom:3px solid #111;padding-bottom:18px"><span class="fs" style="font-size:52px;font-weight:700;letter-spacing:-.02em">${esc(t.outlet)}</span><span style="font-size:26px;color:#666">☰</span></div>
      <div>${pill(t.tag, "#C8102E", "#fff", 24, "letter-spacing:.08em")}</div>
      <div class="fs" style="font-size:${fit(t.headline, sq ? 74 : 86, 60, 52)}px;line-height:1.02;letter-spacing:-.02em">${esc(t.headline)}</div>
      <div style="font-size:${sq ? 30 : 34}px;color:#444;line-height:1.35">${esc(t.dek)}</div>
      <div style="font-size:24px;color:#777">${esc(t.byline)}</div>
      <div style="flex:1;min-height:0;border-radius:6px;overflow:hidden">${photo(d, "width:100%;height:100%")}</div>`);
  },
};

const redFlags: Template = {
  id: "red-flags", name: "Red-flags list", stage: "tofu", group: "notes", inspired: [38, 71],
  why: "A numbered list of symptoms makes people check themselves against it, and each “yes” is a hook.",
  fields: [
    { key: "title", label: "Title", hint: "Put *stars* around the word to make it red" },
    { key: "flags", label: "Red flags", kind: "list" },
  ],
  sample: {
    en: { title: "*5 red flags* your skin is begging for SPF", flags: "You tan just walking to the metro\nNew dark spots every summer\nForehead feels hot by noon\nMakeup slides off by 2pm\nYou skip sunscreen \"because it's cloudy\"" },
    hl: { title: "*5 red flags* ki aapki skin ko SPF chahiye", flags: "Metro tak chalne mein hi tan ho jaata hai\nHar summer naye dark spots\nDopahar tak maatha garam\n2 baje tak makeup gayab\n\"Badal hain\" bolke sunscreen skip" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const items = lines(t.flags).slice(0, sq ? 4 : 5);
    const rows = items.map((f, i) => `<div class="row" style="gap:28px;padding:${sq ? 16 : 22}px 0;border-bottom:2px solid rgba(0,0,0,.1)"><span class="fd" style="width:64px;height:64px;border-radius:50%;background:#E53935;color:#fff;display:grid;place-items:center;font-size:36px;flex:none">${i + 1}</span><span style="font-size:${sq ? 36 : 40}px;font-weight:600">${esc(f)}</span></div>`).join("");
    return root(d, w, h, `background:#FFF6E9;padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column`, `
      <div class="row" style="justify-content:space-between;margin-bottom:${sq ? 20 : 34}px">${logo(d, 48)}<span style="font-size:60px;line-height:0">🚩</span></div>
      <div class="fd" style="font-size:${fit(t.title, sq ? 86 : 98, 40, 58)}px;--hl:transparent">${marks(t.title, "hl").replace(/class="hl"/g, 'class="hl" style="color:#E53935;padding:0"')}</div>
      <div style="margin-top:${sq ? 18 : 34}px">${rows}</div>
      <div class="row" style="margin-top:auto;gap:26px;justify-content:flex-end;padding-top:24px">
        <span class="fh" style="font-size:44px;color:${B.ink};text-align:right">${esc(d.product.name)} can help</span>${product(d, { w: sq ? 170 : 210, h: sq ? 170 : 210, r: 24, shadow: true })}</div>`);
  },
};

const battery: Template = {
  id: "battery", name: "Battery metaphor", stage: "tofu", group: "notes", inspired: [77, 130],
  why: "A low-battery icon explains a feeling in one second. Everyone knows that 3% panic.",
  fields: [
    { key: "headline", label: "Headline" },
    { key: "lowLabel", label: "Low battery label" },
    { key: "lowPct", label: "Low %" },
    { key: "highLabel", label: "Full battery label" },
    { key: "highPct", label: "Full %" },
  ],
  sample: {
    en: { headline: "Your energy at 4pm:", lowLabel: "Without", lowPct: "8", highLabel: "With {product}", highPct: "92" },
    hl: { headline: "Shaam 4 baje aapki energy:", lowLabel: "Bina iske", lowPct: "8", highLabel: "{product} ke saath", highPct: "92" },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const bat = (label: string, pct: string, col: string) => {
      const p = Math.max(2, Math.min(100, Number(pct) || 0));
      return `<div class="col" style="gap:18px;align-items:center;flex:1">
        <div style="font-size:34px;font-weight:700;color:#fff;opacity:.85;text-align:center">${esc(label)}</div>
        <div class="row" style="gap:0"><div style="width:${sq ? 360 : 400}px;height:${sq ? 170 : 190}px;border:10px solid #fff;border-radius:34px;padding:14px"><div style="height:100%;width:${p}%;background:${col};border-radius:16px"></div></div><div style="width:22px;height:70px;background:#fff;border-radius:0 12px 12px 0"></div></div>
        <div class="fd" style="font-size:${sq ? 92 : tall(w, h) ? 110 : 88}px;color:${col}">${p}%</div></div>`;
    };
    const stack = !sq;
    return root(d, w, h, `background:#141110;padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;gap:${sq ? 30 : 50}px`, `
      <div class="row" style="justify-content:space-between">${logo(d, 46, "#fff")}</div>
      <div class="fd" style="font-size:${fit(t.headline, sq ? 82 : 96, 26, 56)}px;color:#fff">${esc(t.headline)}</div>
      <div style="display:flex;flex-direction:${stack ? "column" : "row"};gap:${stack ? (tall(w, h) ? 50 : 24) : 30}px;flex:1;min-height:0;justify-content:center">${bat(t.lowLabel, t.lowPct, "#FF4D3D")}${bat(t.highLabel, t.highPct, mix(B.primary, "#ffffff", 0.05) === "#141110" ? "#3DDC84" : B.primary)}</div>
      <div class="row" style="justify-content:center;gap:20px">${product(d, { w: sq ? 120 : 150, h: sq ? 120 : 150, r: 22 })}<b style="color:#fff;font-size:32px">${esc(d.product.name)}</b></div>`);
  },
};

const callout: Template = {
  id: "audience-callout", name: "Audience callout", stage: "tofu", group: "notes", inspired: [32, 128, 147],
  why: "Naming exactly who it's for (“Men over 30 with…”) makes those people stop, and filters out everyone else for free.",
  fields: [
    { key: "callout", label: "Callout", kind: "long", hint: "Put *stars* around the words to highlight" },
    { key: "sub", label: "Small line" },
  ],
  sample: {
    en: { callout: "Calling every *Indian woman* who gave up on sunscreen because of the *white cast*", sub: "This one's for you. {product}." },
    hl: { callout: "Har us *Indian ladki* ke liye jisne *white cast* ki wajah se sunscreen chhod diya", sub: "Yeh aapke liye hai. {product}." },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h), fg = on(B.primary, B.ink);
    const ps = sq ? 330 : 420;
    return root(d, w, h, `background:${B.primary};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column;--hl:${fg === "#FFFFFF" ? B.ink : "#FFFFFF"}`, `
      <div>${logo(d, 46, fg)}</div>
      <div class="fd" style="margin-top:${sq ? 30 : 50}px;font-size:${fit(t.callout, sq ? 104 : 120, 50, 64)}px;color:${fg};text-transform:uppercase;line-height:.98">${marks(t.callout).replace(/class="hl"/g, `class="hl" style="color:${fg === "#FFFFFF" ? "#fff" : B.ink}"`)}</div>
      <div class="row" style="margin-top:auto;justify-content:space-between;align-items:flex-end;gap:20px">
        <div class="col" style="gap:10px;max-width:520px"><span class="fh" style="font-size:54px;color:${fg}">${esc(t.sub)}</span>${arrow(fg, 170)}</div>
        ${product(d, { w: ps, h: ps, r: 34, shadow: true, style: "transform:rotate(3deg)" })}
      </div>`);
  },
};

const fingerDown: Template = {
  id: "finger-down", name: "“Put a finger down” game", stage: "tofu", group: "notes", inspired: [87],
  why: "It's a game people play in their head. Every line they relate to pulls them deeper in.",
  fields: [
    { key: "title", label: "Title" },
    { key: "items", label: "Lines", kind: "list" },
    { key: "footer", label: "Last line" },
  ],
  sample: {
    en: { title: "Put a finger down if…", items: "Your sunscreen smells like a chemist's shop\nYou carry blotting paper everywhere\nYou've said \"I don't tan\" and then tanned\nYour makeup turns grey by lunch\nYou've given up on SPF at least twice", footer: "All fingers down? Meet {product}." },
    hl: { title: "Ek ungli neeche karo agar…", items: "Aapka sunscreen dawai jaisa smell karta hai\nBag mein hamesha blotting paper\n\"Mujhe tan nahi hota\" bolke tan ho gaye\nLunch tak makeup grey\nKam se kam 2 baar SPF chhod chuke ho", footer: "Saari ungliyan neeche? Milo {product} se." },
  },
  render(d, w, h) {
    const P = pad(w, h), B = d.brand, t = d.t, sq = square(w, h);
    const rows = lines(t.items).slice(0, sq ? 4 : 5).map((x) => `<div class="row" style="gap:26px;padding:${sq ? 14 : 20}px 0"><span style="width:48px;height:48px;border:4px solid ${B.ink};border-radius:12px;flex:none"></span><span style="font-size:${sq ? 36 : 40}px;font-weight:600">${esc(x)}</span></div>`).join("");
    return root(d, w, h, `background:${B.paper};color:${B.ink};padding:${P.t}px ${P.x}px ${P.b}px;display:flex;flex-direction:column`, `
      <div class="row" style="justify-content:space-between;align-items:flex-start">
        <div class="fd" style="font-size:${fit(t.title, sq ? 92 : 106, 22, 60)}px;max-width:760px">${esc(t.title)}</div>
        <svg width="${sq ? 120 : 150}" height="${sq ? 120 : 150}" viewBox="0 0 64 64" aria-hidden="true"><path d="M22 58V30c0-3 4-3 4 0V12c0-4 5-4 5 0v16-4c0-4 5-4 5 0v4-2c0-4 5-4 5 0v4c0-3 4-3 4 0v12c0 9-5 16-13 16h-2c-4 0-8-2-8-0z" fill="${B.primary}" stroke="${B.ink}" stroke-width="2.5" stroke-linejoin="round"/></svg>
      </div>
      <div style="margin-top:${sq ? 16 : 34}px">${rows}</div>
      <div class="row" style="margin-top:auto;gap:28px;background:${B.primary};color:${on(B.primary, B.ink)};border-radius:30px;padding:24px 30px">
        ${product(d, { w: sq ? 130 : 160, h: sq ? 130 : 160, r: 20 })}<span class="fd" style="font-size:${fit(t.footer, 52, 34, 36)}px">${esc(t.footer)}</span></div>`);
  },
};

const billboard: Template = {
  id: "billboard", name: "Billboard mockup", stage: "tofu", group: "native", inspired: [43, 65],
  why: "An ad on a hoarding feels big and real, like the brand is already everywhere.",
  fields: [
    { key: "headline", label: "Billboard headline" },
    { key: "sub", label: "Small line" },
  ],
  sample: {
    en: { headline: "SPF that doesn't feel like SPF.", sub: "{product} · {site}" },
    hl: { headline: "Sunscreen jo sunscreen jaisa nahi lagta.", sub: "{product} · {site}" },
  },
  render(d, w, h) {
    const B = d.brand, t = d.t, sq = square(w, h), T = tall(w, h);
    const bw = 960, bh = sq ? 520 : 560, top = T ? 420 : sq ? 120 : 200, fg = on(B.primary, B.ink);
    const city = `<svg viewBox="0 0 1080 300" preserveAspectRatio="none" style="position:absolute;left:0;bottom:0;width:100%;height:${T ? 520 : 300}px" aria-hidden="true"><path d="M0 300V170h60v-40h50v70h40V90h70v110h30v-60h60v90h40V60h80v140h40v-80h50v60h60V110h70v90h40v-50h60v80h40V80h70v120h30v-40h70v140z" fill="#2b2f45"/><rect y="250" width="1080" height="50" fill="#1d2033"/></svg>`;
    return root(d, w, h, `background:linear-gradient(#7CC4F5,#CFEAFB 70%)`, `
      <div style="position:absolute;right:120px;top:${T ? 230 : 60}px;width:130px;height:130px;border-radius:50%;background:#FFE7A0;box-shadow:0 0 80px #FFE7A0"></div>
      ${city}
      <div style="position:absolute;left:${(w - bw) / 2 + 180}px;top:${top + bh}px;width:30px;height:${h}px;background:#3a3f55"></div>
      <div style="position:absolute;left:${(w + bw) / 2 - 210}px;top:${top + bh}px;width:30px;height:${h}px;background:#3a3f55"></div>
      <div style="position:absolute;left:${(w - bw) / 2}px;top:${top}px;width:${bw}px;height:${bh}px;border:18px solid #E9E9EE;box-shadow:0 30px 60px -20px rgba(0,0,0,.5);background:${B.primary};display:flex;align-items:center;padding:40px;gap:30px;overflow:hidden">
        <div class="col" style="flex:1;gap:24px;color:${fg}"><div>${logo(d, 40, fg)}</div><div class="fd" style="font-size:${fit(t.headline, 84, 30, 50)}px">${esc(t.headline)}</div><div style="font-size:26px;font-weight:600;opacity:.85">${esc(t.sub)}</div></div>
        ${product(d, { w: bh - 120, h: bh - 120, r: 24 })}
      </div>
      <div style="position:absolute;left:${(w - bw) / 2 - 10}px;top:${top + bh + 18}px;width:${bw + 20}px;height:14px;background:#3a3f55"></div>`);
  },
};

const meme: Template = {
  id: "meme-caption", name: "Meme caption", stage: "tofu", group: "native", inspired: [28, 30, 51],
  why: "Meme-style posts get shared and saved. A relatable caption over a real photo feels native to Instagram.",
  usesPhoto: true,
  fields: [
    { key: "caption", label: "Caption", kind: "long" },
    { key: "handle", label: "Watermark" },
  ],
  sample: {
    en: { caption: "me after finding a sunscreen that doesn't make me look like a ghost in photos", handle: "@{brand}" },
    hl: { caption: "jab finally aisa sunscreen mil jaaye jo photo mein bhoot jaisa na dikhaye", handle: "@{brand}" },
  },
  render(d, w, h) {
    const t = d.t, T = tall(w, h), top = T ? 230 : 0;
    const fs = fit(t.caption, 54, 70, 38);
    return root(d, w, h, `background:#fff;display:flex;flex-direction:column;padding-top:${top}px`, `
      <div style="padding:40px 56px;font-size:${fs}px;font-weight:600;line-height:1.25;color:#000">${esc(t.caption)}</div>
      <div style="flex:1;min-height:0;position:relative">${photo(d, "width:100%;height:100%")}
        <span style="position:absolute;right:24px;bottom:${T ? 340 : 22}px;color:#fff;font:700 28px var(--f-inter,Inter),Inter,sans-serif;text-shadow:0 2px 8px rgba(0,0,0,.7)">${esc(t.handle)}</span></div>`);
  },
};

export const tofu: Template[] = [searchBox, aiChat, sticky, notesApp, missing, advertorial, redFlags, battery, callout, fingerDown, billboard, meme];
