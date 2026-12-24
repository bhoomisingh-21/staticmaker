// TOFU formats from the "98 Static Ads" inspiration board: stop the scroll, name the feeling.
import type { Template } from "./types";
import { arrow, avatar, br, esc, fit, fitLine, lines, logo, mix, on, pad, photo, product, search, square, tall } from "./kit";
import { F, T, botPad, hand, status, tint, topPad } from "./boardkit";

export const boardTofu: Template[] = [
  T({
    id: "close-friends-story", name: "Close Friends story", stage: "tofu", group: "native", usesPhoto: true,
    why: "The green Close Friends ring says 'this is just for you', so people read it like a friend's secret.",
    fields: [F("handle", "Handle"), F("text", "Story text", "long"), F("sticker", "Sticker line")],
    en: { handle: "{brand}", text: "ok I wasn't going to post this but {product} genuinely changed my mornings", sticker: "link in bio 🤫" },
    hl: { text: "post nahi karne wali thi but {product} ne sach mein meri mornings badal di", sticker: "link bio mein 🤫" },
    render(d, w, h) {
      const t = d.t, P = pad(w, h);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#000">${photo(d, "position:absolute;inset:0;width:100%;height:100%")}
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.45),transparent 22%,transparent 70%,rgba(0,0,0,.4))"></div>
        <div style="position:absolute;left:28px;right:28px;top:${tall(w, h) ? P.t - 120 : 26}px">
          <div style="height:6px;border-radius:3px;background:rgba(255,255,255,.45);overflow:hidden"><div style="width:45%;height:100%;background:#fff"></div></div>
          <div class="row" style="gap:16px;margin-top:18px;color:#fff;font:600 30px var(--f-inter,Inter),sans-serif">
            <span style="width:64px;height:64px;border-radius:50%;padding:4px;background:#1BD741"><span style="display:block;width:100%;height:100%;border-radius:50%;background:${d.brand.primary};border:3px solid #000"></span></span>
            ${esc(t.handle)} <span style="opacity:.7">2h</span>
            <span style="margin-left:auto;background:#1BD741;border-radius:999px;padding:8px 16px;font-size:24px">★ Close Friends</span></div></div>
        <div style="position:absolute;left:8%;right:8%;top:42%;text-align:center"><span style="background:#fff;color:#111;font:700 ${fit(t.text, 70, 46, 30)}px/1.35 var(--f-inter,Inter),sans-serif;padding:6px 14px;box-decoration-break:clone;-webkit-box-decoration-break:clone;border-radius:10px">${esc(t.text)}</span></div>
        ${t.sticker ? `<div style="position:absolute;left:0;right:0;bottom:${tall(w, h) ? P.b : 90}px;text-align:center"><span style="background:#fff;color:#111;border-radius:16px;padding:18px 30px;font:800 34px var(--f-inter,Inter),sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)">🔗 ${esc(t.sticker)}</span></div>` : ""}</div>`;
    },
  }),
  T({
    id: "lofi-reminders", name: "Lo-fi handwritten + Reminders", stage: "tofu", group: "notes",
    why: "Looks like someone's real to-do list. Lo-fi beats polished when people scroll past ads.",
    fields: [F("title", "List title"), F("items", "Reminders (one per line, start done ones with x )", "list"), F("note", "Handwritten note")],
    en: { title: "Reminders", items: "x drink water\nx 10k steps\nreorder {product}\ncall mom", note: "the only one I never skip ↑" },
    hl: { items: "x paani piyo\nx 10k steps\n{product} reorder karna\nmummy ko call", note: "bas yeh kabhi miss nahi hota ↑" },
    render(d, w, h) {
      const t = d.t, items = lines(t.items).slice(0, 6), sq = square(w, h);
      const row = (s: string) => { const done = /^x\s/i.test(s), txt = s.replace(/^x\s/i, ""); return `<div class="row" style="gap:24px;padding:22px 0;border-bottom:1px solid #E5E5EA"><span style="width:44px;height:44px;border-radius:50%;border:3px solid ${done ? "#FF9500" : "#C7C7CC"};background:${done ? "#FF9500" : "transparent"};flex:none"></span><span style="font:500 ${sq ? 38 : 42}px var(--f-inter,Inter),sans-serif;color:${done ? "#8E8E93" : "#111"}">${esc(txt)}</span></div>`; };
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#F2F2F7;padding:${topPad(w, h)}px 60px ${botPad(w, h)}px">${status()}
        <div style="font:800 76px var(--f-inter,Inter),sans-serif;color:#FF9500;margin:36px 0 18px">${esc(t.title)}</div>
        <div style="background:#fff;border-radius:24px;padding:10px 34px">${items.map(row).join("")}</div>
        <div style="margin-top:40px;transform:rotate(-3deg);margin-left:120px">${hand(t.note, sq ? 64 : 76, "#E0245E")}</div></div>`;
    },
  }),
  T({
    id: "whiteboard-drawing", name: "Whiteboard diagram", stage: "tofu", group: "notes",
    why: "A marker diagram explains the problem in three boxes. It feels like a lesson, not an ad.",
    fields: [F("title", "Title"), F("steps", "Three boxes (one per line)", "list"), F("note", "Note under it")],
    en: { title: "why your skin feels tight", steps: "harsh face wash\nbroken barrier\n{product} fixes it", note: "(it's not your skin type. it's the routine)" },
    hl: { title: "skin tight kyun lagti hai", steps: "harsh face wash\nbarrier toot gaya\n{product} theek karta hai", note: "(skin type nahi, routine ki galti hai)" },
    render(d, w, h) {
      const t = d.t, s = lines(t.steps).slice(0, 3), T2 = tall(w, h);
      const box = (x: string, c: string) => `<div class="fm" style="border:6px solid ${c};border-radius:18px;padding:26px 30px;font-size:${fit(x, 46, 22, 30)}px;color:${c};text-align:center;background:#fff;min-width:60%">${esc(x)}</div>`;
      const cols = ["#1E5BC6", "#D62828", "#1B7A3E"];
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:linear-gradient(#FAFAFA,#ECEDEF);padding:${topPad(w, h, 70)}px 80px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;align-items:center;gap:${T2 ? 36 : 18}px;border:22px solid #B9BEC4">
        <div class="fm" style="font-size:${fit(t.title, 64, 26, 40)}px;color:#111;text-align:center;text-decoration:underline">${esc(t.title)}</div>
        ${s.map((x, i) => box(x, cols[i]) + (i < s.length - 1 ? `<div style="font:900 60px/1 sans-serif;color:#333">↓</div>` : "")).join("")}
        <div class="fh" style="font-size:44px;color:#555;text-align:center">${esc(t.note)}</div></div>`;
    },
  }),
  T({
    id: "handwritten-note", name: "Handwritten note", stage: "tofu", group: "notes",
    why: "A note in real handwriting gets read to the end. Nobody expects an ad to be written by hand.",
    fields: [F("text", "The note", "long"), F("sign", "Signed by")],
    en: { text: "dear me,\nstop buying 10 products\nthat don't work.\none good serum is enough.\nit's called {product}.", sign: "— you, 3 weeks later" },
    hl: { text: "dear me,\n10 products kharidna band karo\njo kaam nahi karte.\nek accha serum kaafi hai.\nnaam hai {product}.", sign: "— tum, 3 hafte baad" },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#E9E3D8;display:grid;place-items:center;padding:${topPad(w, h)}px 60px ${botPad(w, h)}px">
        <div style="width:88%;background:#FFFDF6 repeating-linear-gradient(transparent 0 70px,#C9D7EA 70px 72px);padding:80px 70px 60px 110px;transform:rotate(-1.5deg);box-shadow:0 30px 60px -30px rgba(0,0,0,.45);position:relative">
          <div style="position:absolute;left:80px;top:0;bottom:0;width:3px;background:#E79A9A"></div>
          ${hand(t.text, square(w, h) ? 58 : 66, "#1B2A6B")}<div class="fh" style="font-size:50px;color:#1B2A6B;margin-top:30px;text-align:right">${esc(t.sign)}</div></div></div>`;
    },
  }),
  T({
    id: "hiring-post", name: "Hiring post", stage: "tofu", group: "letter",
    why: "A fake job post ('Chief Glow Officer') is funny, gets shared, and lists your benefits as perks.",
    fields: [F("role", "Job title"), F("perks", "Perks (one per line)", "list"), F("apply", "How to apply")],
    en: { role: "We're hiring: Chief Glow Officer", perks: "No experience needed\nMust have dry or dull skin\nPaid in compliments\n2 minutes a day", apply: "Apply at {site}" },
    hl: { role: "Hiring: Chief Glow Officer", perks: "Experience nahi chahiye\nDry ya dull skin ho\nSalary: compliments\nRoz 2 minute", apply: "Apply karo: {site}" },
    render(d, w, h) {
      const t = d.t, B = d.brand, p = lines(t.perks).slice(0, 5);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#F3F2EF;padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;justify-content:center">
        <div style="background:#fff;border-radius:24px;padding:50px;box-shadow:0 2px 0 #E0DFDC">
          <div class="row" style="gap:22px">${avatar(B.name, 96, B.primary)}<div class="col"><b style="font-size:36px">${esc(B.name)}</b><span style="font-size:26px;color:#666">Hiring · Remote · Full time</span></div><span style="margin-left:auto;background:#0A66C2;color:#fff;border-radius:999px;padding:14px 26px;font:700 26px sans-serif">#hiring</span></div>
          <div class="fd" style="font-size:${fit(t.role, 76, 30, 44)}px;margin:40px 0 30px;color:#111">${esc(t.role)}</div>
          ${p.map((x) => `<div class="row" style="gap:18px;font-size:36px;padding:10px 0"><span style="color:#0A66C2">✓</span>${esc(x)}</div>`).join("")}
          <div class="row" style="gap:24px;margin-top:34px">${product(d, { w: 150, h: 150, r: 20, bg: "#F6F6F6" })}<span style="background:#0A66C2;color:#fff;border-radius:999px;padding:22px 40px;font:700 34px sans-serif">${esc(t.apply)}</span></div></div></div>`;
    },
  }),
  T({
    id: "pattern-interrupt", name: "Pattern interrupt", stage: "tofu", group: "letter", usesPhoto: true,
    why: "One strange line over a photo breaks the scroll habit. The weirder, the better (stay on brand).",
    fields: [F("text", "The strange line"), F("sub", "Small line")],
    en: { text: "STOP. Your moisturiser is lying to you.", sub: "(here's what it's not telling you)" },
    hl: { text: "RUKO. Tumhara moisturiser jhooth bol raha hai.", sub: "(yeh nahi bata raha tumhe)" },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#000">${photo(d, "position:absolute;inset:0;width:100%;height:100%;filter:grayscale(.3) contrast(1.1)")}
        <div style="position:absolute;inset:0;background:rgba(0,0,0,.35)"></div>
        <div style="position:absolute;left:60px;right:60px;top:50%;transform:translateY(-50%);text-align:center">
          <div class="fd" style="font-size:${fit(t.text, 110, 28, 70)}px;color:#fff;text-transform:uppercase;line-height:.95;text-shadow:0 6px 30px rgba(0,0,0,.5)">${esc(t.text)}</div>
          <div style="margin-top:30px;font:600 36px var(--f-inter,Inter),sans-serif;color:#fff;opacity:.9">${esc(t.sub)}</div></div></div>`;
    },
  }),
  T({
    id: "poster-ad", name: "Typographic poster", stage: "tofu", group: "notes",
    why: "Huge type and one product, like a gig poster. Clean, bold, and it reads in half a second.",
    fields: [F("headline", "Headline (use | for a second line)"), F("sub", "Line under it")],
    en: { headline: "SKIN DAY|EVERY DAY", sub: "{product} · {price}" },
    render(d, w, h) {
      const t = d.t, B = d.brand, [a, b] = String(t.headline || "").split("|"), T2 = tall(w, h);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.paper};padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;justify-content:space-between">
        <div class="fd" style="font-size:${T2 ? 200 : 160}px;line-height:.85;color:${B.ink};letter-spacing:-.05em">${esc(a)}</div>
        <div style="display:grid;place-items:center;flex:1">${product(d, { w: T2 ? 600 : 520, h: T2 ? 560 : 460, r: 0, bg: B.paper })}</div>
        <div class="fd" style="font-size:${T2 ? 200 : 160}px;line-height:.85;color:${B.primary};letter-spacing:-.05em;text-align:right">${esc(b || "")}</div>
        <div class="row" style="justify-content:space-between;font:700 32px var(--f-inter,Inter),sans-serif;color:${B.ink};border-top:4px solid ${B.ink};padding-top:20px;margin-top:20px">${logo(d, 40)}<span>${esc(t.sub)}</span></div></div>`;
    },
  }),
  T({
    id: "softboard-note", name: "Corkboard notes", stage: "tofu", group: "notes",
    why: "Pinned notes on a corkboard feel personal and messy in a good way, like a real bedroom wall.",
    fields: [F("notes", "Notes (one per line)", "list"), F("big", "Big note")],
    en: { notes: "drink more water\nsleep by 11\nSPF daily", big: "{product} every night. no excuses." },
    hl: { notes: "paani zyada\n11 baje tak so jao\nroz SPF", big: "roz raat {product}. koi bahana nahi." },
    render(d, w, h) {
      const t = d.t, n = lines(t.notes).slice(0, 3), cols = ["#FFF59D", "#B3E5FC", "#F8BBD0"];
      const note = (x: string, i: number) => `<div class="fh" style="position:absolute;left:${[8, 54, 14][i]}%;top:${[12, 16, 44][i]}%;width:36%;aspect-ratio:1;background:${cols[i]};padding:30px;font-size:52px;color:#222;transform:rotate(${[-6, 5, -3][i]}deg);box-shadow:0 14px 24px -12px rgba(0,0,0,.5)"><span style="position:absolute;top:-14px;left:46%;width:30px;height:30px;border-radius:50%;background:#D62828"></span>${esc(x)}</div>`;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#C49A6C radial-gradient(rgba(0,0,0,.08) 2px,transparent 2px);background-size:14px 14px;border:26px solid #7B5434">
        ${n.map(note).join("")}
        <div style="position:absolute;left:44%;right:6%;bottom:${tall(w, h) ? 18 : 8}%;background:#fff;padding:30px;transform:rotate(3deg);box-shadow:0 14px 24px -12px rgba(0,0,0,.5)">${product(d, { w: "100%", h: 260, r: 4, bg: "#fff" })}<div class="fh" style="font-size:48px;margin-top:14px">${esc(t.big)}</div></div></div>`;
    },
  }),
  T({
    id: "google-images", name: "Google image results", stage: "tofu", group: "native",
    why: "Looks like a Google search with your product in every result: it must be the one everyone talks about.",
    fields: [F("query", "Search"), F("labels", "Result labels (one per line)", "list")],
    en: { query: "best serum for dry skin india", labels: "{brand}.in\nVogue India\nReddit\nNykaa Beauty" },
    render(d, w, h) {
      const t = d.t, L = lines(t.labels).slice(0, 4), sq = square(w, h);
      const tile = (x: string, i: number) => `<div class="col" style="gap:10px">${i % 2 === 0 ? product(d, { w: "100%", h: sq ? 300 : 360, r: 18, bg: "#F1F3F4" }) : photo(d, `width:100%;height:${sq ? 300 : 360}px;border-radius:18px`)}<span style="font:500 26px Arial,sans-serif;color:#202124">${esc(x)}</span></div>`;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#fff;padding:${topPad(w, h)}px 50px ${botPad(w, h)}px">
        <div class="row" style="gap:12px;font:500 56px Arial,sans-serif;justify-content:center;margin-bottom:26px"><span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span></div>
        <div class="row" style="gap:20px;border:2px solid #DFE1E5;border-radius:999px;padding:22px 30px;font:400 32px Arial,sans-serif;color:#202124;box-shadow:0 2px 8px rgba(0,0,0,.1)">${search("#9AA0A6", 32)}${esc(t.query)}</div>
        <div class="row" style="gap:34px;margin:24px 10px;font:500 26px Arial,sans-serif;color:#5F6368"><span>All</span><span style="color:#1A73E8;border-bottom:4px solid #1A73E8;padding-bottom:10px">Images</span><span>Shopping</span><span>News</span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:22px">${L.map(tile).join("")}</div></div>`;
    },
  }),
  T({
    id: "fb-text-post", name: "Facebook text post", stage: "tofu", group: "native",
    why: "A big-text status on a colour background reads like a friend venting, not a brand selling.",
    fields: [F("name", "Name"), F("text", "Post", "long")],
    en: { name: "Megha Rao", text: "unpopular opinion: you don't need a 10-step routine. you need ONE thing that works." },
    hl: { text: "unpopular opinion: 10-step routine nahi chahiye. bas EK cheez chahiye jo kaam kare." },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#F0F2F5;padding:${topPad(w, h)}px 40px ${botPad(w, h)}px;display:flex;flex-direction:column;justify-content:center">
        <div style="background:#fff;border-radius:20px;overflow:hidden">
          <div class="row" style="gap:18px;padding:30px">${avatar(t.name, 80, "#1877F2")}<div class="col"><b style="font-size:32px">${esc(t.name)}</b><span style="font-size:24px;color:#65676B">2h · 🌍</span></div></div>
          <div style="background:linear-gradient(135deg,${B.primary},${mix(B.primary, B.second, 0.6)});min-height:560px;display:grid;place-items:center;padding:60px;text-align:center;color:${on(B.primary)};font:800 ${fit(t.text, 62, 40, 40)}px/1.25 var(--f-inter,Inter),sans-serif">${esc(t.text)}</div>
          <div class="row" style="justify-content:space-between;padding:24px 30px;font-size:26px;color:#65676B"><span>👍❤️😆 2.4K</span><span>318 comments · 92 shares</span></div>
          <div class="row" style="justify-content:space-around;border-top:1px solid #E4E6EB;padding:20px;font:600 28px sans-serif;color:#65676B"><span>👍 Like</span><span>💬 Comment</span><span>↗ Share</span></div></div></div>`;
    },
  }),
  T({
    id: "diary-note", name: "Diary page", stage: "tofu", group: "notes",
    why: "A dated diary entry tells a tiny story. People read diaries; they skip ads.",
    fields: [F("date", "Date"), F("text", "Entry", "long")],
    en: { date: "Monday, 14 March", text: "Dear diary,\nsomeone asked if I got a facial.\nI didn't.\nI just started {product} 3 weeks ago.\nnot telling anyone else 🤫" },
    hl: { text: "Dear diary,\nkisi ne pucha facial karwaya kya.\nnahi karwaya.\nbas 3 hafte se {product} laga rahi hoon.\nkisi ko nahi bataungi 🤫" },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#3B2A22;display:grid;place-items:center;padding:${topPad(w, h)}px 50px ${botPad(w, h)}px">
        <div style="width:90%;background:#FBF4E6 repeating-linear-gradient(transparent 0 66px,#D8CDB8 66px 68px);border-radius:8px 24px 24px 8px;padding:60px 60px 60px 90px;box-shadow:inset 26px 0 30px -20px rgba(0,0,0,.35),0 30px 60px -30px rgba(0,0,0,.6)">
          <div class="fh" style="font-size:48px;color:#B4566B;text-align:right">${esc(t.date)}</div>
          ${hand(t.text, square(w, h) ? 56 : 62, "#2B2B5E")}
          <div style="margin-top:20px">${product(d, { w: 200, h: 200, r: 6, bg: "#FBF4E6", style: "transform:rotate(-4deg);border:10px solid #fff;box-shadow:0 8px 20px rgba(0,0,0,.25)" })}</div></div></div>`;
    },
  }),
  T({
    id: "bin-it", name: "Throw it out", stage: "tofu", group: "compare",
    why: "Showing the old products going in the bin makes the switch feel decided, not considered.",
    fields: [F("title", "Title"), F("bin", "What goes in the bin (one per line)", "list"), F("keep", "What stays")],
    en: { title: "my shelf, after 3 weeks", bin: "harsh foaming cleanser\n3 'miracle' creams\ntoner that burns", keep: "just {product}" },
    hl: { title: "3 hafte baad meri shelf", bin: "harsh foaming face wash\n3 'miracle' creams\njalne wala toner", keep: "bas {product}" },
    render(d, w, h) {
      const t = d.t, B = d.brand, b = lines(t.bin).slice(0, 4);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${tint(B.second, 0.6)};padding:${topPad(w, h, 64)}px 64px ${botPad(w, h, 64)}px;display:flex;flex-direction:column;gap:30px">
        <div class="fd" style="font-size:${fit(t.title, 74, 26, 44)}px;color:${B.ink}">${esc(t.title)}</div>
        <div class="row" style="gap:40px;flex:1;align-items:stretch">
          <div class="col" style="flex:1;gap:16px;justify-content:center"><div style="font-size:150px;line-height:1">🗑️</div>${b.map((x) => `<div style="font:600 34px var(--f-inter,Inter),sans-serif;color:#7A6F66;text-decoration:line-through;text-decoration-color:#D62828;text-decoration-thickness:4px">${esc(x)}</div>`).join("")}</div>
          <div class="col" style="flex:1;gap:20px;align-items:center;justify-content:center;background:#fff;border-radius:30px;padding:30px">${product(d, { w: "100%", h: 420, r: 20 })}<div class="fd" style="font-size:44px;color:${B.primary};text-align:center">✓ ${esc(t.keep)}</div></div></div></div>`;
    },
  }),
  T({
    id: "striked-text", name: "Struck-out claims", stage: "tofu", group: "letter",
    why: "Crossing out the usual promises and leaving one honest line makes the honest line hit harder.",
    fields: [F("lies", "Crossed-out claims (one per line)", "list"), F("truth", "The honest line")],
    en: { lies: "glass skin overnight\n100% natural miracle\ndermatologist's secret", truth: "just a serum that repairs your skin barrier. in about 3 weeks." },
    hl: { lies: "raat bhar mein glass skin\n100% natural miracle\ndermat ka secret", truth: "bas ek serum jo skin barrier repair karta hai. lagbhag 3 hafte mein." },
    render(d, w, h) {
      const t = d.t, B = d.brand, L = lines(t.lies).slice(0, 4);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#FFFFFF;padding:${topPad(w, h, 80)}px 80px ${botPad(w, h, 80)}px;display:flex;flex-direction:column;justify-content:center;gap:26px">
        ${L.map((x) => `<div class="fd" style="font-size:${fit(x, 72, 22, 44)}px;color:#B9B3AC;position:relative;display:inline-block;align-self:flex-start">${esc(x)}<span style="position:absolute;left:-10px;right:-10px;top:52%;height:10px;background:#D62828;transform:rotate(-2deg)"></span></div>`).join("")}
        <div class="fd" style="font-size:${fit(t.truth, 66, 50, 40)}px;color:${B.ink};margin-top:20px">${esc(t.truth)}</div>
        <div class="row" style="justify-content:space-between;margin-top:20px">${logo(d, 46)}${product(d, { w: 180, h: 180, r: 20, bg: "#fff" })}</div></div>`;
    },
  }),
  T({
    id: "snap-story", name: "Snapchat story", stage: "tofu", group: "native", usesPhoto: true,
    why: "The black Snapchat text bar over a casual photo feels like a real person's snap.",
    fields: [F("text", "Snap caption")],
    en: { text: "3 weeks of {product} and my skin is literally behaving 😭" },
    hl: { text: "3 hafte {product} aur skin finally behave kar rahi hai 😭" },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#000">${photo(d, "position:absolute;inset:0;width:100%;height:100%")}
        <div class="row" style="position:absolute;left:30px;right:30px;top:${tall(w, h) ? pad(w, h).t - 140 : 30}px;gap:16px;color:#fff;font:700 30px var(--f-inter,Inter),sans-serif;text-shadow:0 2px 8px rgba(0,0,0,.6)">${avatar(d.brand.name, 64, "#FFFC00")} ${esc(d.brand.name)} <span style="opacity:.8;font-weight:500">just now</span></div>
        <div style="position:absolute;left:0;right:0;top:58%;background:rgba(0,0,0,.6);color:#fff;text-align:center;padding:18px 40px;font:500 ${fit(t.text, 44, 40, 30)}px/1.3 var(--f-inter,Inter),sans-serif">${esc(t.text)}</div></div>`;
    },
  }),
  T({
    id: "distorted-headline", name: "Distorted headline", stage: "tofu", group: "letter",
    why: "Stretched, squashed type looks like a glitch, and a glitch is the one thing a thumb stops for.",
    fields: [F("headline", "Headline"), F("sub", "Line under it")],
    en: { headline: "DRY SKIN?", sub: "we can fix that. {product}." },
    hl: { sub: "theek ho jayega. {product}." },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.ink};color:#fff;padding:${topPad(w, h, 60)}px 50px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden">
        <div class="fd" style="font-size:${fitLine(t.headline, w - 130, 250, 0.72)}px;line-height:.8;transform:scaleY(1.9) skewX(-8deg);transform-origin:top left;color:${B.second};mix-blend-mode:screen;white-space:nowrap">${esc(t.headline)}</div>
        <div style="display:grid;place-items:center">${product(d, { w: 460, h: 460, r: 30, bg: "#fff" })}</div>
        <div class="row" style="justify-content:space-between;font:700 40px var(--f-inter,Inter),sans-serif">${esc(t.sub)}${logo(d, 40, "#fff")}</div></div>`;
    },
  }),
  T({
    id: "ig-story-poll", name: "Instagram story poll", stage: "tofu", group: "native", usesPhoto: true,
    why: "A poll sticker makes people answer in their head. Once they've answered, they're already in.",
    fields: [F("question", "Poll question"), F("yes", "Option 1"), F("no", "Option 2"), F("text", "Text on top")],
    en: { question: "do you still use a harsh face wash?", yes: "yes 😬", no: "switched ✨", text: "be honest" },
    hl: { question: "abhi bhi harsh face wash use karte ho?", yes: "haan 😬", no: "switch kiya ✨", text: "sach batao" },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#000">${photo(d, "position:absolute;inset:0;width:100%;height:100%")}
        <div style="position:absolute;left:28px;right:28px;top:${tall(w, h) ? pad(w, h).t - 140 : 26}px;height:6px;border-radius:3px;background:rgba(255,255,255,.5)"><div style="width:30%;height:100%;background:#fff"></div></div>
        <div class="fh" style="position:absolute;left:0;right:0;top:${tall(w, h) ? 26 : 14}%;text-align:center;font-size:90px;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.5)">${esc(t.text)}</div>
        <div style="position:absolute;left:14%;right:14%;top:46%;background:#fff;border-radius:30px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.35);text-align:center">
          <div style="background:linear-gradient(90deg,#F58529,#DD2A7B,#8134AF);color:#fff;font:800 ${fit(t.question, 40, 30, 30)}px/1.25 var(--f-inter,Inter),sans-serif;padding:30px">${esc(t.question)}</div>
          <div class="row" style="font:800 44px var(--f-inter,Inter),sans-serif"><span style="flex:1;padding:34px;color:#8134AF;border-right:2px solid #eee">${esc(t.yes)}</span><span style="flex:1;padding:34px;color:#DD2A7B">${esc(t.no)}</span></div></div></div>`;
    },
  }),
  T({
    id: "news-headline", name: "Breaking news", stage: "tofu", group: "letter", usesPhoto: true,
    why: "A TV-news strip makes anything feel urgent and newsworthy. Keep the claim true.",
    tip: "No fake news outlets or made-up facts: the headline must be true about your brand.",
    fields: [F("tag", "Red label"), F("headline", "Headline"), F("ticker", "Ticker line")],
    en: { tag: "BREAKING", headline: "Indian brand sells out its serum 3 times in a month", ticker: "{product} back in stock · {price} · free shipping · {site}" },
    hl: { headline: "Desi brand ka serum ek mahine mein 3 baar sold out", ticker: "{product} wapas stock mein · {price} · free shipping · {site}" },
    render(d, w, h) {
      const t = d.t, b = botPad(w, h, 60);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#000">${photo(d, "position:absolute;inset:0;width:100%;height:100%")}
        <div style="position:absolute;left:0;right:0;bottom:${b}px">
          <span style="display:inline-block;background:#D90000;color:#fff;font:900 40px var(--f-archivo,Archivo),sans-serif;padding:14px 30px;margin-left:40px">${esc(t.tag)}</span>
          <div style="background:#fff;color:#111;font:900 ${fit(t.headline, 54, 40, 36)}px/1.1 var(--f-archivo,Archivo),sans-serif;padding:24px 40px">${esc(t.headline)}</div>
          <div style="background:#0B1F4B;color:#fff;font:600 28px var(--f-inter,Inter),sans-serif;padding:16px 40px;white-space:nowrap;overflow:hidden">${esc(t.ticker)}</div></div>
        <div style="position:absolute;right:40px;top:${topPad(w, h, 40)}px;background:rgba(0,0,0,.6);color:#fff;font:800 28px sans-serif;padding:10px 18px;border-radius:6px">● LIVE</div></div>`;
    },
  }),
  T({
    id: "turns-out", name: "\"Turns out…\"", stage: "tofu", group: "letter",
    why: "'Turns out…' sounds like a discovery the reader hasn't made yet. Curiosity does the rest.",
    fields: [F("text", "Turns out… (finish the line)"), F("sub", "Line under it")],
    en: { text: "turns out my skin wasn't 'sensitive'. my barrier was just broken.", sub: "fixed it with {product}" },
    hl: { text: "pata chala meri skin 'sensitive' nahi thi. barrier toota hua tha.", sub: "{product} se theek hua" },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.paper};padding:${topPad(w, h, 80)}px 80px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:space-between">
        <div class="fs" style="font-size:${fit(t.text, 92, 50, 58)}px;line-height:1.05;color:${B.ink}">${esc(t.text)}</div>
        <div class="row" style="gap:30px">${product(d, { w: 300, h: 300, r: 26, bg: "#fff" })}<div class="col" style="gap:14px"><span class="fh" style="font-size:54px;color:${B.primary}">${esc(t.sub)}</span>${logo(d, 40)}</div></div></div>`;
    },
  }),
  T({
    id: "at-age", name: "\"At 25… at 35…\"", stage: "tofu", group: "compare",
    why: "Ages let every reader find themselves in one line, then nod at the next.",
    fields: [F("rows", "Lines (age | what happens)", "list"), F("end", "Last line")],
    en: { rows: "At 22 | you can sleep at 3am and look fine\nAt 28 | you can't\nAt 32 | your skin remembers everything", end: "at any age: {product}" },
    hl: { rows: "22 pe | 3 baje so ke bhi fresh\n28 pe | ab nahi\n32 pe | skin sab yaad rakhti hai", end: "har umar mein: {product}" },
    render(d, w, h) {
      const t = d.t, B = d.brand, R = lines(t.rows).slice(0, 4).map((x) => x.split("|").map((y) => y.trim()));
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#fff;padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:center;gap:26px">
        ${R.map(([a, b]) => `<div class="row" style="gap:30px;align-items:baseline"><span class="fd" style="font-size:80px;color:${B.primary};min-width:280px">${esc(a)}</span><span style="font:600 40px/1.25 var(--f-inter,Inter),sans-serif;color:${B.ink}">${esc(b || "")}</span></div>`).join("")}
        <div class="row" style="gap:26px;margin-top:20px;background:${tint(B.primary, 0.88)};border-radius:24px;padding:24px">${product(d, { w: 170, h: 170, r: 18 })}<span class="fd" style="font-size:52px;color:${B.ink}">${esc(t.end)}</span></div></div>`;
    },
  }),
  T({
    id: "interactive-ui", name: "Toggle switches", stage: "tofu", group: "native",
    why: "iPhone settings toggles turn a list of benefits into something people want to 'switch on'.",
    fields: [F("title", "Screen title"), F("toggles", "Toggles (one per line, start OFF ones with - )", "list")],
    en: { title: "Skin settings", toggles: "Barrier repair\nAll-day hydration\nNo more redness\n- Harsh face wash\n- 10-step routine" },
    hl: { title: "Skin settings", toggles: "Barrier repair\nPoore din hydration\nRedness khatam\n- Harsh face wash\n- 10-step routine" },
    render(d, w, h) {
      const t = d.t, L = lines(t.toggles).slice(0, 6);
      const tg = (s: string) => { const off = /^-\s*/.test(s), x = s.replace(/^-\s*/, ""); return `<div class="row" style="justify-content:space-between;padding:28px 34px;border-bottom:1px solid #E5E5EA;font:500 40px var(--f-inter,Inter),sans-serif"><span>${esc(x)}</span><span style="width:110px;height:66px;border-radius:999px;background:${off ? "#E9E9EB" : "#34C759"};position:relative"><span style="position:absolute;top:4px;${off ? "left:4px" : "right:4px"};width:58px;height:58px;border-radius:50%;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.2)"></span></span></div>`; };
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#F2F2F7;padding:${topPad(w, h)}px 50px ${botPad(w, h)}px">${status()}
        <div style="font:800 70px var(--f-inter,Inter),sans-serif;margin:36px 10px 26px">${esc(t.title)}</div>
        <div class="row" style="gap:24px;background:#fff;border-radius:24px;padding:26px 30px;margin-bottom:30px">${product(d, { w: 120, h: 120, r: 26, bg: "#F6F6F6" })}<div class="col"><b style="font-size:38px">${esc(d.product.name)}</b><span style="font-size:28px;color:#8E8E93">${esc(d.brand.name)} · Connected</span></div></div>
        <div style="background:#fff;border-radius:24px;overflow:hidden">${L.map(tg).join("")}</div></div>`;
    },
  }),
  T({
    id: "invest-in-me", name: "\"Invest in me\"", stage: "tofu", group: "compare",
    why: "Puts your price next to things people happily spend on. Suddenly it's the smallest number.",
    fields: [F("rows", "Spends (thing | price)", "list"), F("end", "Your line")],
    en: { rows: "Coffee this month | ₹1,800\nFood delivery | ₹4,200\nThat jacket you returned | ₹3,499", end: "{product}, for 2 months of better skin | {price}" },
    hl: { rows: "Is mahine coffee | ₹1,800\nFood delivery | ₹4,200\nWoh jacket jo return ki | ₹3,499", end: "{product}, 2 mahine achhi skin | {price}" },
    render(d, w, h) {
      const t = d.t, B = d.brand, R = lines(t.rows).slice(0, 4).map((x) => x.split("|").map((y) => y.trim()));
      const [e1, e2] = String(t.end || "").split("|").map((y) => y.trim());
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#FAF8F4;padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:center;gap:10px">
        <div class="fd" style="font-size:80px;color:${B.ink};margin-bottom:30px">invest in me.</div>
        ${R.map(([a, b]) => `<div class="row fc" style="justify-content:space-between;font-size:38px;color:#7A736B;padding:18px 0;border-bottom:2px dashed #D9D2C7"><span>${esc(a)}</span><span>${esc(b || "")}</span></div>`).join("")}
        <div class="row" style="justify-content:space-between;gap:20px;font:800 42px var(--f-inter,Inter),sans-serif;color:${B.ink};padding:28px;margin-top:20px;background:#fff;border:4px solid ${B.ink};border-radius:20px"><span>${esc(e1)}</span><span style="color:${B.primary}">${esc(e2 || "")}</span></div>
        <div style="display:grid;place-items:end;margin-top:10px">${product(d, { w: 220, h: 220, r: 20, bg: "#FAF8F4" })}</div></div>`;
    },
  }),
  T({
    id: "keep-scrolling", name: "\"Keep scrolling if…\"", stage: "tofu", group: "letter",
    why: "Telling people to keep scrolling makes the right people stop. Reverse psychology, still works.",
    fields: [F("top", "Top line"), F("items", "…if (one per line)", "list"), F("end", "Stop line")],
    en: { top: "keep scrolling if…", items: "your skin never feels tight\nmakeup never looks patchy\nyou've never googled 'skin barrier'", end: "still here? meet {product}." },
    hl: { top: "scroll karte raho agar…", items: "skin kabhi tight nahi lagti\nmakeup kabhi patchy nahi hota\n'skin barrier' kabhi google nahi kiya", end: "abhi bhi yahin ho? milo {product} se." },
    render(d, w, h) {
      const t = d.t, B = d.brand, L = lines(t.items).slice(0, 4);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.ink};color:#fff;padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:space-between">
        <div><div class="fd" style="font-size:86px">${esc(t.top)}</div>${L.map((x) => `<div style="font:500 40px/1.3 var(--f-inter,Inter),sans-serif;padding:16px 0;opacity:.85">→ ${esc(x)}</div>`).join("")}</div>
        <div class="row" style="gap:30px;background:#fff;color:${B.ink};border-radius:28px;padding:30px">${product(d, { w: 200, h: 200, r: 20 })}<span class="fd" style="font-size:52px">${esc(t.end)}</span></div>
        <div style="text-align:center;font-size:50px;opacity:.6">⌄</div></div>`;
    },
  }),
  T({
    id: "photo-scribble", name: "Handwriting on the photo", stage: "tofu", group: "notes", usesPhoto: true,
    why: "Words scribbled right on the photo (on skin, on the product) feel raw and personal, like a creator's post.",
    fields: [F("top", "Scribble at the top"), F("label", "Label with an arrow"), F("bottom", "Scribble at the bottom")],
    en: { top: "week 3 of {product}", label: "no more dry patches", bottom: "not sponsored. I just love it" },
    hl: { top: "{product} ka week 3", label: "dry patches gayab", bottom: "sponsored nahi. bas pasand hai" },
    render(d, w, h) {
      const t = d.t, P = pad(w, h);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#000">${photo(d, "position:absolute;inset:0;width:100%;height:100%")}
        <div class="fm" style="position:absolute;left:60px;right:60px;top:${tall(w, h) ? P.t : 60}px;font-size:${fit(t.top, 84, 24, 54)}px;color:#fff;text-shadow:0 3px 14px rgba(0,0,0,.55);transform:rotate(-3deg)">${esc(t.top)}</div>
        <div style="position:absolute;left:8%;top:44%;display:flex;flex-direction:column;align-items:flex-start;transform:rotate(-5deg)"><span class="fm" style="font-size:60px;color:#FFE45C;text-shadow:0 3px 12px rgba(0,0,0,.6)">${esc(t.label)}</span><span style="margin-left:120px">${arrow("#FFE45C", 200)}</span></div>
        <div class="fm" style="position:absolute;left:60px;right:60px;bottom:${tall(w, h) ? P.b : 60}px;text-align:right;font-size:52px;color:#fff;text-shadow:0 3px 14px rgba(0,0,0,.55);transform:rotate(2deg)">${esc(t.bottom)}</div></div>`;
    },
  }),
  T({
    id: "mirror-note", name: "Note on the mirror", stage: "tofu", group: "notes",
    why: "Lipstick on a bathroom mirror is a private moment. It feels like a reminder, not a pitch.",
    fields: [F("text", "Written on the mirror", "long")],
    en: { text: "you are\nnot your\nskin bad days\n♡\n(but use {product} tho)" },
    hl: { text: "tum apne\nskin ke bure din\nnahi ho\n♡\n(par {product} lagao)" },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:linear-gradient(160deg,#DCE3E8,#B8C4CC 60%,#9AA8B2);padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 70)}px;display:flex;flex-direction:column;justify-content:space-between">
        <div style="position:absolute;inset:0;background:linear-gradient(120deg,transparent 30%,rgba(255,255,255,.45) 38%,transparent 46%)"></div>
        <div style="position:relative;text-align:center;transform:rotate(-4deg);margin-top:20px">${hand(t.text, square(w, h) ? 84 : 96, "#C8203F", "fm")}</div>
        <div style="position:relative;display:grid;place-items:center">${product(d, { w: 300, h: 300, r: 20, bg: "rgba(255,255,255,.55)", shadow: true })}</div></div>`;
    },
  }),
  T({
    id: "address-this", name: "\"We have to address this\"", stage: "tofu", group: "letter",
    why: "Sounds like a statement about a controversy. Everyone reads a statement.",
    fields: [F("title", "Title"), F("text", "Statement", "long"), F("sign", "Signed")],
    en: { title: "We have to address this.", text: "A lot of you have messaged us asking if {product} really works in 3 weeks.\n\nNo, it doesn't.\n\nFor most people it starts working in 10 days.", sign: "— Team {brand}" },
    hl: { title: "Humein yeh clear karna hai.", text: "Bahut logon ne pucha ki kya {product} sach mein 3 hafte mein kaam karta hai.\n\nNahi.\n\nZyaadatar logon ke liye 10 din mein shuru ho jata hai.", sign: "— Team {brand}" },
    render(d, w, h) {
      const t = d.t;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#FFFFFF;padding:${topPad(w, h, 80)}px 80px ${botPad(w, h, 80)}px;display:flex;flex-direction:column;justify-content:center;gap:34px">
        ${logo(d, 50)}
        <div class="fd" style="font-size:${fit(t.title, 80, 26, 50)}px;color:#111">${esc(t.title)}</div>
        <div style="font:400 ${square(w, h) ? 36 : 40}px/1.45 var(--f-inter,Inter),sans-serif;color:#333">${br(t.text)}</div>
        <div style="font:700 34px var(--f-inter,Inter),sans-serif;color:#111">${esc(t.sign)}</div></div>`;
    },
  }),
];
