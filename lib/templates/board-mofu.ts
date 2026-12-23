// MOFU formats from the "98 Static Ads" inspiration board: proof, comparisons, real people's words.
import type { Template } from "./types";
import { avatar, br, esc, fit, lines, logo, mix, on, pad, photo, product, rupee, square, stars, tall } from "./kit";
import { F, T, botPad, status, tint, topPad } from "./boardkit";

export const boardMofu: Template[] = [
  T({
    id: "before-after-split", name: "Before / after panels", stage: "mofu", group: "proof", usesPhoto: true,
    why: "Two panels, one swipe of the eye: the problem on the left, your product's result on the right.",
    tip: "Only show results a real customer could get. No edited 'after' photos.",
    fields: [F("before", "Before label"), F("after", "After label"), F("beforeText", "Before (one per line)", "list"), F("afterText", "After (one per line)", "list")],
    en: { before: "BEFORE", after: "AFTER 3 WEEKS", beforeText: "tight after washing\nflaky patches\nmakeup clings", afterText: "soft all day\nno flakes\nmakeup sits smooth" },
    hl: { after: "3 HAFTE BAAD", beforeText: "wash ke baad tight\nflaky patches\nmakeup chipakta hai", afterText: "poore din soft\nflakes nahi\nmakeup smooth" },
    render(d, w, h) {
      const t = d.t, B = d.brand, sq = square(w, h);
      const col = (lab: string, items: string, good: boolean) => `<div class="col" style="flex:1;gap:22px;padding:34px;background:${good ? "#fff" : "#EDEBE8"};border-radius:28px">
        <span style="align-self:flex-start;background:${good ? B.primary : "#8B847C"};color:${good ? on(B.primary) : "#fff"};font:900 30px var(--f-archivo,Archivo),sans-serif;padding:12px 22px;border-radius:999px">${esc(lab)}</span>
        ${good ? photo(d, `width:100%;height:${sq ? 300 : 420}px;border-radius:20px`) : `<div style="width:100%;height:${sq ? 300 : 420}px;border-radius:20px;background:#CFC9C1;display:grid;place-items:center;font-size:120px;filter:grayscale(1)">😣</div>`}
        ${lines(items).slice(0, 3).map((x) => `<div class="row" style="gap:14px;font:600 32px var(--f-inter,Inter),sans-serif;color:${good ? B.ink : "#6E675F"}">${good ? "✓" : "✕"} ${esc(x)}</div>`).join("")}</div>`;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${tint(B.second, 0.55)};padding:${topPad(w, h, 50)}px 50px ${botPad(w, h, 50)}px;display:flex;gap:24px;align-items:center">${col(t.before, t.beforeText, false)}${col(t.after, t.afterText, true)}</div>`;
    },
  }),
  T({
    id: "transformation-steps", name: "Transformation in 3 steps", stage: "mofu", group: "proof",
    why: "Three frames left to right show the journey. People picture themselves at step one.",
    fields: [F("title", "Title"), F("steps", "Steps (label | text)", "list")],
    en: { title: "what 21 days of {product} looks like", steps: "Day 1 | skin feels calmer after one use\nDay 7 | no more tightness after washing\nDay 21 | soft, even, makeup sits better" },
    hl: { title: "{product} ke 21 din", steps: "Din 1 | ek baar mein skin shaant\nDin 7 | wash ke baad tightness nahi\nDin 21 | soft, even, makeup better" },
    render(d, w, h) {
      const t = d.t, B = d.brand, S = lines(t.steps).slice(0, 3).map((x) => x.split("|").map((y) => y.trim()));
      const sq = square(w, h);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#fff;padding:${topPad(w, h, 60)}px 50px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;gap:30px;justify-content:center">
        <div class="fd" style="font-size:${fit(t.title, 66, 30, 44)}px;color:${B.ink};text-align:center">${esc(t.title)}</div>
        <div style="display:flex;${sq ? "" : "flex-direction:column;"}gap:20px">${S.map(([a, b], i) => `<div class="col" style="flex:1;gap:14px;background:${mix(B.primary, "#FFFFFF", 0.9 - i * 0.12)};border-radius:24px;padding:28px">
          <span class="fd" style="font-size:44px;color:${B.primary}">${esc(a)}</span><span style="font:600 30px/1.3 var(--f-inter,Inter),sans-serif;color:${B.ink}">${esc(b || "")}</span>
          ${i === S.length - 1 ? product(d, { w: "100%", h: sq ? 200 : 260, r: 18 }) : ""}</div>`).join(sq ? "" : "")}</div></div>`;
    },
  }),
  T({
    id: "benefit-orbit", name: "Minimal infographic", stage: "mofu", group: "compare",
    why: "Product in the centre, four short benefits around it. Clean, premium, readable at a glance.",
    fields: [F("title", "Title"), F("points", "Four benefits (one per line)", "list")],
    en: { title: "one serum. four jobs.", points: "repairs the barrier\nhydrates for 24h\ncalms redness\nfragrance-free" },
    hl: { title: "ek serum. chaar kaam.", points: "barrier repair\n24 ghante hydration\nredness shaant\nkoi fragrance nahi" },
    render(d, w, h) {
      const t = d.t, B = d.brand, p = lines(t.points).slice(0, 4);
      const pos = ["left:6%;top:28%", "right:6%;top:28%", "left:6%;bottom:16%", "right:6%;bottom:16%"];
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:radial-gradient(circle at 50% 55%,#FFFFFF,${tint(B.second, 0.5)} 80%)">
        <div class="fd" style="position:absolute;left:0;right:0;top:${topPad(w, h, 70)}px;text-align:center;font-size:${fit(t.title, 74, 26, 46)}px;color:${B.ink}">${esc(t.title)}</div>
        <div style="position:absolute;left:30%;right:30%;top:30%;bottom:20%;display:grid;place-items:center">${product(d, { w: "100%", h: "100%", r: 0, bg: "transparent", style: "filter:drop-shadow(0 30px 30px rgba(0,0,0,.25))" })}</div>
        ${p.map((x, i) => `<div style="position:absolute;${pos[i]};width:26%;background:rgba(255,255,255,.85);backdrop-filter:blur(6px);border-radius:22px;padding:22px;box-shadow:0 10px 30px -14px rgba(0,0,0,.3)"><span style="display:block;width:20px;height:20px;border-radius:50%;background:${B.primary};margin-bottom:12px"></span><span style="font:700 30px/1.25 var(--f-inter,Inter),sans-serif;color:${B.ink}">${esc(x)}</span></div>`).join("")}</div>`;
    },
  }),
  T({
    id: "review-annotated", name: "Review + photo notes", stage: "mofu", group: "proof", usesPhoto: true,
    why: "A real review with hand-drawn circles and notes on the photo: proof, explained.",
    tip: "Use a real review, with permission.",
    fields: [F("name", "Reviewer"), F("review", "Review", "long"), F("note1", "Note on photo 1"), F("note2", "Note on photo 2")],
    en: { name: "Kavya S. ✓ Verified buyer", review: "my skin used to sting with every product. this is the first serum that doesn't.", note1: "no redness!", note2: "so soft" },
    hl: { review: "har product se skin jalti thi. yeh pehla serum hai jisse nahi jalti.", note1: "redness nahi!", note2: "itni soft" },
    render(d, w, h) {
      const t = d.t, sq = square(w, h);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#F7F5F2;padding:${topPad(w, h, 50)}px 50px ${botPad(w, h, 50)}px;display:flex;flex-direction:column;gap:26px">
        <div style="background:#fff;border-radius:24px;padding:30px;box-shadow:0 2px 0 #E8E3DC">${stars(5, 36)}<div style="font:500 ${fit(t.review, 36, 34, 28)}px/1.35 var(--f-inter,Inter),sans-serif;margin:16px 0">“${esc(t.review)}”</div><b style="font-size:28px;color:#555">${esc(t.name)}</b></div>
        <div style="position:relative;flex:1;border-radius:24px;overflow:hidden">${photo(d, "position:absolute;inset:0;width:100%;height:100%")}
          <div style="position:absolute;left:14%;top:20%;width:${sq ? 200 : 260}px;height:${sq ? 140 : 180}px;border:6px solid #FFE45C;border-radius:50%;transform:rotate(-8deg)"></div>
          <span class="fm" style="position:absolute;left:8%;top:6%;font-size:52px;color:#FFE45C;text-shadow:0 2px 10px rgba(0,0,0,.6)">${esc(t.note1)}</span>
          <span class="fm" style="position:absolute;right:8%;bottom:10%;font-size:52px;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.6);transform:rotate(-4deg)">${esc(t.note2)} ↖</span></div></div>`;
    },
  }),
  T({
    id: "imessage", name: "iPhone text message", stage: "mofu", group: "native",
    why: "Blue bubbles between friends. The most believable recommendation on a phone.",
    fields: [F("contact", "Contact"), F("messages", "Messages (me: / them:, [photo] for your product)", "list")],
    en: { contact: "Didi 💕", messages: "them: what did you do to your skin??\nme: nothing!!\nme: ok fine. this\nme: [photo]\nthem: sending me the link rn" },
    hl: { contact: "Didi 💕", messages: "them: skin ko kya kiya??\nme: kuch nahi!!\nme: achha theek hai. yeh\nme: [photo]\nthem: link bhej abhi" },
    render(d, w, h) {
      const t = d.t, sq = square(w, h), M = lines(t.messages).slice(0, sq ? 5 : 7);
      const bub = (m: string) => { const me = /^me\s*:/i.test(m), x = m.replace(/^(me|them)\s*:\s*/i, ""); const ph = /^\[photo\]$/i.test(x);
        return `<div style="align-self:${me ? "flex-end" : "flex-start"};max-width:74%;${ph ? "" : `background:${me ? "#0A84FF" : "#E9E9EB"};color:${me ? "#fff" : "#111"};padding:18px 28px;border-radius:40px;`}font:400 ${sq ? 36 : 40}px/1.3 var(--f-inter,Inter),sans-serif">${ph ? product(d, { w: sq ? 300 : 380, h: sq ? 300 : 380, r: 30, fill: true }) : esc(x)}</div>`; };
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#fff;display:flex;flex-direction:column;padding-bottom:${botPad(w, h, 40)}px">
        <div style="background:#F6F6F6;padding:${tall(w, h) ? pad(w, h).t - 60 : 30}px 40px 24px;text-align:center;border-bottom:1px solid #ddd">${avatar(t.contact, 90, "#A0A0A8")}<div style="font:500 30px var(--f-inter,Inter),sans-serif;margin-top:10px">${esc(t.contact)} ›</div></div>
        <div class="col" style="flex:1;justify-content:flex-end;gap:14px;padding:30px 36px">${M.map(bub).join("")}<span style="align-self:flex-end;font-size:22px;color:#8E8E93">Delivered</span></div></div>`;
    },
  }),
  T({
    id: "quote-static", name: "Big quote", stage: "mofu", group: "proof",
    why: "One line, giant quote marks, a real name. Simple, confident, and it reads in one second.",
    tip: "Use a real customer quote.",
    fields: [F("quote", "Quote", "long"), F("name", "Who said it")],
    en: { quote: "I stopped buying 'fixes'. this one actually fixed it.", name: "Ritika, 29 · Bengaluru" },
    hl: { quote: "'fixes' kharidna band kiya. isne sach mein theek kiya.", name: "Ritika, 29 · Bengaluru" },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${B.paper};padding:${topPad(w, h, 80)}px 80px ${botPad(w, h, 80)}px;display:flex;flex-direction:column;justify-content:center;gap:30px">
        <div class="fs" style="font-size:260px;line-height:.6;color:${B.primary}">“</div>
        <div class="fs" style="font-size:${fit(t.quote, 92, 40, 56)}px;line-height:1.05;color:${B.ink}">${esc(t.quote)}</div>
        <div class="row" style="justify-content:space-between;align-items:flex-end"><div class="col" style="gap:10px">${stars(5, 34)}<span style="font:600 32px var(--f-inter,Inter),sans-serif;color:${B.ink}">— ${esc(t.name)}</span></div>${product(d, { w: 220, h: 220, r: 20, bg: B.paper })}</div></div>`;
    },
  }),
  T({
    id: "fb-post", name: "Facebook post", stage: "mofu", group: "native", usesPhoto: true,
    why: "A normal person's Facebook post with a photo and a lot of comments. Social proof built in.",
    fields: [F("name", "Name"), F("text", "Post", "long"), F("stats", "Reactions line")],
    en: { name: "Sneha Kulkarni", text: "Not an ad, just sharing because 4 of you asked: this is the serum. 3 weeks in. My skin finally feels normal.", stats: "1.2K · 246 comments" },
    hl: { text: "Ad nahi hai, 4 logon ne pucha isliye: yeh hai serum. 3 hafte ho gaye. Skin finally normal lagti hai." },
    render(d, w, h) {
      const t = d.t, sq = square(w, h);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#F0F2F5;padding:${topPad(w, h, 30)}px 30px ${botPad(w, h, 30)}px;display:flex;flex-direction:column;justify-content:center">
        <div style="background:#fff;border-radius:20px;overflow:hidden">
          <div class="row" style="gap:18px;padding:26px 30px 12px">${avatar(t.name, 76, "#1877F2")}<div class="col"><b style="font-size:30px">${esc(t.name)}</b><span style="font-size:22px;color:#65676B">Yesterday at 8:14 PM · 🌍</span></div></div>
          <div style="font:400 ${fit(t.text, 32, 30, 26)}px/1.4 Arial,sans-serif;padding:10px 30px 20px;color:#050505">${esc(t.text)}</div>
          ${photo(d, `width:100%;height:${sq ? 460 : 640}px`)}
          <div class="row" style="justify-content:space-between;padding:20px 30px;font-size:24px;color:#65676B"><span>👍❤️ ${esc(t.stats)}</span></div></div></div>`;
    },
  }),
  T({
    id: "reddit-thread", name: "Reddit thread", stage: "mofu", group: "native",
    why: "Reddit is where people go for honest opinions. A thread with upvotes reads as unbiased.",
    tip: "Base it on real customer words; don't invent fake users.",
    fields: [F("sub", "Subreddit"), F("title", "Post title"), F("reply", "Top reply", "long"), F("reply2", "Second reply")],
    en: { sub: "r/IndianSkincareAddicts", title: "Finally found something for my damaged barrier (not sponsored)", reply: "Same!! {product} is the only thing that didn't sting. 3 weeks in and the redness is gone.", reply2: "saving this thread" },
    render(d, w, h) {
      const t = d.t;
      const up = (n: string) => `<span class="row" style="gap:10px;font:700 26px sans-serif;color:#1A1A1B"><span style="color:#FF4500">⬆</span>${n}<span style="color:#7193FF">⬇</span></span>`;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#DAE0E6;padding:${topPad(w, h, 40)}px 40px ${botPad(w, h, 40)}px;display:flex;flex-direction:column;gap:20px;justify-content:center">
        <div style="background:#fff;border-radius:18px;padding:30px">
          <div class="row" style="gap:14px;font:700 26px sans-serif"><span style="width:44px;height:44px;border-radius:50%;background:#FF4500;color:#fff;display:grid;place-items:center">r/</span>${esc(t.sub)} <span style="font-weight:400;color:#787C7E">· 6h</span></div>
          <div style="font:700 ${fit(t.title, 42, 36, 32)}px/1.25 sans-serif;margin:18px 0">${esc(t.title)}</div>
          ${product(d, { w: "100%", h: square(w, h) ? 300 : 420, r: 14, bg: "#F6F7F8" })}
          <div class="row" style="gap:30px;margin-top:18px">${up("2.3k")}<span style="font:600 24px sans-serif;color:#787C7E">💬 184 comments</span></div></div>
        <div style="background:#fff;border-radius:18px;padding:26px 30px;border-left:6px solid #EDEFF1">
          <b style="font-size:24px">u/dewy_and_done</b> <span style="font-size:22px;color:#787C7E">· 5h</span>
          <div style="font:400 30px/1.4 sans-serif;margin:12px 0">${esc(t.reply)}</div>${up("612")}
          <div style="margin:18px 0 0 30px;padding-left:20px;border-left:4px solid #EDEFF1"><b style="font-size:22px">u/notsponsored_lol</b><div style="font-size:28px;margin-top:6px">${esc(t.reply2)}</div></div></div></div>`;
    },
  }),
  T({
    id: "trustpilot", name: "Star review card", stage: "mofu", group: "proof",
    why: "Green star boxes are instantly read as 'verified review'. Trust in one glance.",
    tip: "Use a real review and your real rating. Don't use the Trustpilot name or logo unless you're on it.",
    fields: [F("title", "Review title"), F("review", "Review", "long"), F("name", "Name"), F("rating", "Your real rating line")],
    en: { title: "Actually works on sensitive skin", review: "I've tried everything for my dry patches. This is the first serum that didn't sting and actually fixed them in a few weeks.", name: "Priya M. · Verified purchase", rating: "Rated Excellent · 4.8 / 5" },
    render(d, w, h) {
      const t = d.t;
      const box = (s = 56) => `<span style="display:inline-flex;gap:6px">${Array.from({ length: 5 }, () => `<span style="width:${s}px;height:${s}px;background:#00B67A;display:grid;place-items:center;color:#fff;font-size:${s * 0.7}px">★</span>`).join("")}</span>`;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#F1F1E8;padding:${topPad(w, h, 60)}px 60px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;justify-content:center;gap:30px">
        <div style="background:#fff;border-radius:16px;padding:44px;box-shadow:0 2px 0 #E2E2D8">${box()}
          <div style="font:800 ${fit(t.title, 48, 30, 34)}px var(--f-inter,Inter),sans-serif;margin:28px 0 16px;color:#191919">${esc(t.title)}</div>
          <div style="font:400 ${fit(t.review, 36, 34, 28)}px/1.45 var(--f-inter,Inter),sans-serif;color:#333">${esc(t.review)}</div>
          <div class="row" style="gap:16px;margin-top:26px">${avatar(t.name, 64, "#E5E5DD")}<span style="font:600 28px sans-serif;color:#555">${esc(t.name)}</span></div></div>
        <div class="row" style="justify-content:space-between;gap:20px"><div class="col" style="gap:10px">${box(40)}<b style="font-size:30px">${esc(t.rating)}</b></div>${product(d, { w: 220, h: 220, r: 20 })}</div></div>`;
    },
  }),
  T({
    id: "rating-compare", name: "Rating comparison", stage: "mofu", group: "compare",
    why: "Two ratings side by side, theirs and yours. The gap does the selling.",
    tip: "Only compare with real, public ratings, and don't name competitors.",
    fields: [F("them", "Their label"), F("themScore", "Their rating"), F("themLine", "Their review line"), F("us", "Your label"), F("usScore", "Your rating"), F("usLine", "Your review line")],
    en: { them: "The serum you're using", themScore: "3.1", themLine: "\"made my skin sting\"", us: "{product}", usScore: "4.8", usLine: "\"first one that didn't sting\"" },
    hl: { them: "Jo serum abhi use karte ho", themLine: "\"skin jalti thi\"", usLine: "\"pehla jo nahi jalta\"" },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      const card = (lab: string, sc: string, ln: string, good: boolean) => `<div class="col" style="flex:1;gap:18px;padding:36px;border-radius:28px;background:${good ? "#fff" : "#ECEAE6"};border:${good ? `5px solid ${B.primary}` : "5px solid transparent"};align-items:center;text-align:center">
        <span style="font:700 30px/1.2 var(--f-inter,Inter),sans-serif;color:${good ? B.ink : "#7A736B"}">${esc(lab)}</span>
        <span class="fd" style="font-size:130px;color:${good ? B.primary : "#9C948B"}">${esc(sc)}</span>${stars(Number(sc) || 0, 40, good ? "#00B67A" : "#B8B0A6")}
        <span style="font:italic 500 30px/1.3 var(--f-inter,Inter),sans-serif;color:#555">${esc(ln)}</span>${good ? product(d, { w: 200, h: 200, r: 18 }) : ""}</div>`;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${tint(B.second, 0.6)};padding:${topPad(w, h, 50)}px 50px ${botPad(w, h, 50)}px;display:flex;gap:24px;align-items:center">${card(t.them, t.themScore, t.themLine, false)}${card(t.us, t.usScore, t.usLine, true)}</div>`;
    },
  }),
  T({
    id: "amazon-orders", name: "\"Your orders\" list", stage: "mofu", group: "native",
    why: "The same product ordered again and again in an orders list: the best proof of repeat buying.",
    fields: [F("title", "Screen title"), F("dates", "Order dates (one per line)", "list")],
    en: { title: "Your Orders", dates: "Delivered 12 Mar\nDelivered 9 Feb\nDelivered 6 Jan\nDelivered 4 Dec" },
    render(d, w, h) {
      const t = d.t, D = lines(t.dates).slice(0, square(w, h) ? 3 : 4);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#EAEDED;padding:${topPad(w, h, 30)}px 30px ${botPad(w, h, 30)}px">
        <div style="background:#232F3E;color:#fff;font:700 40px Arial,sans-serif;padding:26px 30px;border-radius:14px 14px 0 0">${esc(t.title)}</div>
        ${D.map((x) => `<div class="row" style="gap:26px;background:#fff;padding:26px 30px;border-bottom:1px solid #DDD">${product(d, { w: 170, h: 170, r: 10 })}<div class="col" style="gap:8px;flex:1"><b style="font:700 30px Arial,sans-serif;color:#007600">${esc(x)}</b><span style="font:400 30px/1.25 Arial,sans-serif;color:#0F1111">${esc(d.product.name)}</span><span style="font-size:26px;color:#565959">${esc(rupee(d.product.price))}</span></div><span style="background:#FFD814;border-radius:999px;padding:14px 22px;font:500 24px Arial,sans-serif">↻ Buy it again</span></div>`).join("")}</div>`;
    },
  }),
  T({
    id: "health-app", name: "Health app stats", stage: "mofu", group: "proof",
    why: "Results shown in a familiar app screen feel measured, not claimed.",
    tip: "Show numbers your product can really move.",
    fields: [F("metric", "What's measured"), F("value", "Today's value"), F("change", "Change line"), F("note", "Note")],
    en: { metric: "Skin hydration", value: "78%", change: "↑ 31% since you started {product}", note: "Average of the last 7 days" },
    hl: { change: "↑ 31% jab se {product} shuru kiya", note: "Pichhle 7 din ka average" },
    render(d, w, h) {
      const t = d.t, bars = [32, 40, 44, 52, 60, 70, 78];
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#F2F2F7;padding:${topPad(w, h)}px 50px ${botPad(w, h)}px">${status()}
        <div style="font:800 70px var(--f-inter,Inter),sans-serif;margin:30px 0 26px">Summary</div>
        <div style="background:#fff;border-radius:28px;padding:36px">
          <div class="row" style="gap:14px;font:700 32px var(--f-inter,Inter),sans-serif;color:#FF2D55">♥ ${esc(t.metric)}</div>
          <div style="font:800 120px var(--f-inter,Inter),sans-serif;margin:16px 0 4px">${esc(t.value)}</div>
          <div style="font:600 32px var(--f-inter,Inter),sans-serif;color:#34C759">${esc(t.change)}</div>
          <div class="row" style="align-items:flex-end;gap:18px;height:300px;margin-top:30px">${bars.map((b, i) => `<div style="flex:1;height:${b * 3.6}px;border-radius:12px;background:${i === 6 ? "#FF2D55" : "#FFC2D1"}"></div>`).join("")}</div>
          <div style="font-size:26px;color:#8E8E93;margin-top:16px">${esc(t.note)}</div></div>
        <div class="row" style="gap:24px;background:#fff;border-radius:28px;padding:24px 30px;margin-top:24px">${product(d, { w: 110, h: 110, r: 22, bg: "#F6F6F6" })}<b style="font-size:34px">${esc(d.product.name)}</b></div></div>`;
    },
  }),
  T({
    id: "four-grid", name: "4-grid", stage: "mofu", group: "compare",
    why: "Four tiles, four reasons. A tidy grid looks like a magazine page and is easy to scan.",
    fields: [F("tiles", "Three tiles next to the product (one per line)", "list")],
    en: { tiles: "repairs your barrier\nno sting, no fragrance\n{price} for 2 months" },
    hl: { tiles: "barrier repair\nna jalan, na fragrance\n2 mahine ke liye {price}" },
    render(d, w, h) {
      const t = d.t, B = d.brand, L = lines(t.tiles).slice(0, 4);
      const cols = [B.paper, tint(B.primary, 0.85), tint(B.second, 0.5), B.primary];
      const tile = (x: string, i: number) => i === 0
        ? `<div style="background:#fff;display:grid;place-items:center;position:relative">${product(d, { w: "92%", h: "92%", r: 0 })}</div>`
        : `<div style="background:${cols[i]};display:flex;align-items:flex-end;padding:40px"><span class="fd" style="font-size:${fit(x, 64, 20, 40)}px;color:${on(cols[i], B.ink)}">${esc(x)}</span></div>`;
      const items = ["", ...L.slice(0, 3)];
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:10px;background:#fff;padding:${tall(w, h) ? `${pad(w, h).t}px 0 ${pad(w, h).b}px` : "0"}">${items.map(tile).join("")}</div>`;
    },
  }),
  T({
    id: "three-reasons", name: "3 reasons why", stage: "mofu", group: "compare",
    why: "Numbered reasons are easy to read and easy to believe. Three is the magic number.",
    fields: [F("title", "Title"), F("reasons", "Reasons (one per line)", "list")],
    en: { title: "3 reasons people switch to {product}", reasons: "It fixes the cause (your barrier), not just the dryness\nIt doesn't sting, even on sensitive skin\nOne bottle lasts 2 months" },
    hl: { title: "log {product} pe kyun switch karte hain: 3 reasons", reasons: "Dryness nahi, uski wajah (barrier) theek karta hai\nSensitive skin pe bhi nahi jalta\nEk bottle 2 mahine chalti hai" },
    render(d, w, h) {
      const t = d.t, B = d.brand, R = lines(t.reasons).slice(0, 3);
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#fff;padding:${topPad(w, h, 70)}px 70px ${botPad(w, h, 60)}px;display:flex;flex-direction:column;gap:30px;justify-content:center">
        <div class="fd" style="font-size:${fit(t.title, 70, 34, 44)}px;color:${B.ink}">${esc(t.title)}</div>
        ${R.map((x, i) => `<div class="row" style="gap:28px;align-items:flex-start"><span class="fd" style="flex:none;width:96px;height:96px;border-radius:50%;background:${B.primary};color:${on(B.primary)};display:grid;place-items:center;font-size:54px">${i + 1}</span><span style="font:600 ${square(w, h) ? 34 : 38}px/1.3 var(--f-inter,Inter),sans-serif;color:${B.ink};padding-top:12px">${esc(x)}</span></div>`).join("")}
        <div class="row" style="justify-content:space-between;margin-top:10px">${logo(d, 44)}${product(d, { w: 200, h: 200, r: 20 })}</div></div>`;
    },
  }),
  T({
    id: "traffic-light", name: "Red light, green light", stage: "mofu", group: "compare",
    why: "Red and green tell people what to stop and what to start, without reading a word.",
    fields: [F("stop", "Stop doing (one per line)", "list"), F("start", "Start doing (one per line)", "list")],
    en: { stop: "hot water face wash\n5 actives at once\nskipping moisturiser", start: "lukewarm water\none barrier serum\n{product} morning + night" },
    hl: { stop: "garam paani se face wash\nek saath 5 actives\nmoisturiser skip", start: "halka garam paani\nek barrier serum\nsubah + raat {product}" },
    render(d, w, h) {
      const t = d.t;
      const blk = (items: string, c: string, lab: string) => `<div style="flex:1;border-radius:30px;background:#fff;padding:34px;border-top:18px solid ${c}"><div class="row" style="gap:16px;font:900 40px var(--f-archivo,Archivo),sans-serif;color:${c};margin-bottom:16px"><span style="width:50px;height:50px;border-radius:50%;background:${c};box-shadow:0 0 30px ${c}"></span>${lab}</div>${lines(items).slice(0, 4).map((x) => `<div style="font:600 34px/1.3 var(--f-inter,Inter),sans-serif;padding:10px 0">${esc(x)}</div>`).join("")}</div>`;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#1C1C1E;padding:${topPad(w, h, 50)}px 50px ${botPad(w, h, 50)}px;display:flex;flex-direction:${square(w, h) ? "row" : "column"};gap:24px;align-items:stretch">${blk(t.stop, "#FF3B30", "STOP")}<div style="flex:1;display:flex;flex-direction:column;gap:20px">${blk(t.start, "#34C759", "START")}<div style="display:grid;place-items:center">${product(d, { w: 220, h: 220, r: 20 })}</div></div></div>`;
    },
  }),
  T({
    id: "newsletter", name: "Newsletter screenshot", stage: "mofu", group: "native",
    why: "Looks like a genuinely useful email someone forwarded you. Teaches first, sells second.",
    fields: [F("from", "From"), F("subject", "Subject"), F("body", "Body", "long")],
    en: { from: "{brand} skin notes", subject: "Why your moisturiser stopped working", body: "Quick one this week.\n\nIf your skin feels tight 10 minutes after washing, it's not 'dry skin'. It's a weak barrier.\n\nMoisturiser sits on top. A barrier serum like {product} fixes what's underneath." },
    hl: { subject: "Tumhara moisturiser kaam kyun nahi karta", body: "Is hafte chhota sa note.\n\nAgar wash ke 10 minute baad skin tight lagti hai, toh yeh 'dry skin' nahi. Barrier kamzor hai.\n\nMoisturiser upar rehta hai. {product} jaisa barrier serum neeche se theek karta hai." },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#F4F4F4;padding:${topPad(w, h, 40)}px 40px ${botPad(w, h, 40)}px">
        <div style="background:#fff;border-radius:20px;overflow:hidden;height:100%;display:flex;flex-direction:column">
          <div style="padding:30px 36px;border-bottom:1px solid #eee"><div style="font:700 40px var(--f-inter,Inter),sans-serif">${esc(t.subject)}</div><div class="row" style="gap:16px;margin-top:18px">${avatar(B.name, 60, B.primary)}<div class="col"><b style="font-size:26px">${esc(t.from)}</b><span style="font-size:22px;color:#777">to me · 7:02 AM</span></div></div></div>
          <div style="padding:30px 36px;flex:1"><div style="background:${B.primary};color:${on(B.primary)};text-align:center;padding:30px;border-radius:12px;margin-bottom:26px">${logo(d, 50, on(B.primary))}</div>
            <div style="font:400 ${square(w, h) ? 29 : 32}px/1.5 Georgia,serif;color:#222">${br(t.body)}</div></div></div></div>`;
    },
  }),
  T({
    id: "thank-you-email", name: "Order thank-you email", stage: "mofu", group: "native",
    why: "An order confirmation makes the purchase feel already done, and normal.",
    fields: [F("title", "Headline"), F("note", "Note", "long")],
    en: { title: "Thank you for your order!", note: "Your skin's about to have its best month. We packed it with love (and a sample)." },
    hl: { title: "Order ke liye thank you!", note: "Tumhari skin ka best mahina shuru hone wala hai. Pyaar se pack kiya (aur ek sample bhi)." },
    render(d, w, h) {
      const t = d.t, B = d.brand;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${tint(B.second, 0.6)};padding:${topPad(w, h, 50)}px 50px ${botPad(w, h, 50)}px;display:flex;align-items:center">
        <div style="background:#fff;border-radius:20px;width:100%;padding:50px;text-align:center">
          ${logo(d, 54)}<div style="font-size:90px;margin:24px 0 10px">📦</div>
          <div class="fd" style="font-size:${fit(t.title, 64, 26, 42)}px;color:${B.ink}">${esc(t.title)}</div>
          <div style="font:400 32px/1.45 var(--f-inter,Inter),sans-serif;color:#555;margin:20px 0 30px">${esc(t.note)}</div>
          <div class="row" style="gap:24px;text-align:left;border-top:1px solid #eee;border-bottom:1px solid #eee;padding:24px 0">${product(d, { w: 150, h: 150, r: 14 })}<div class="col" style="flex:1"><b style="font-size:30px">${esc(d.product.name)}</b><span style="font-size:26px;color:#777">Qty 1</span></div><b style="font-size:32px">${esc(rupee(d.product.price))}</b></div>
          <div style="margin-top:30px;display:inline-block;background:${B.ink};color:#fff;border-radius:12px;padding:20px 40px;font:700 30px sans-serif">Track your order</div></div></div>`;
    },
  }),
  T({
    id: "ig-dms", name: "Instagram DMs", stage: "mofu", group: "native",
    why: "Customer DMs saying 'it worked' are word of mouth you can screenshot.",
    tip: "Use real DMs, with permission.",
    fields: [F("name", "Customer handle"), F("messages", "Messages (them: / me:)", "list")],
    en: { name: "aditi.daily", messages: "them: ok I need to tell you something\nthem: my derm asked what I changed 😭\nthem: it's literally just {product}\nme: this made our whole day 🥹" },
    hl: { messages: "them: ek baat batani hai\nthem: mere derm ne pucha kya change kiya 😭\nthem: bas {product} hai\nme: humara din ban gaya 🥹" },
    render(d, w, h) {
      const t = d.t, M = lines(t.messages).slice(0, 6);
      const bub = (m: string) => { const me = /^me\s*:/i.test(m), x = m.replace(/^(me|them)\s*:\s*/i, "");
        return `<div style="align-self:${me ? "flex-end" : "flex-start"};max-width:76%;background:${me ? "linear-gradient(135deg,#7B2FF7,#C13584)" : "#EFEFEF"};color:${me ? "#fff" : "#111"};padding:18px 28px;border-radius:36px;font:400 ${square(w, h) ? 34 : 38}px/1.3 var(--f-inter,Inter),sans-serif">${esc(x)}</div>`; };
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:#fff;display:flex;flex-direction:column;padding-bottom:${botPad(w, h, 40)}px">
        <div class="row" style="gap:20px;padding:${tall(w, h) ? pad(w, h).t - 60 : 30}px 36px 24px;border-bottom:1px solid #eee"><span style="font-size:44px">‹</span><span style="width:76px;height:76px;border-radius:50%;padding:4px;background:linear-gradient(45deg,#F58529,#DD2A7B,#8134AF)">${avatar(t.name, 68, "#ddd")}</span><b style="font-size:32px">${esc(t.name)}</b></div>
        <div class="col" style="flex:1;justify-content:flex-end;gap:14px;padding:30px 36px">${M.map(bub).join("")}</div></div>`;
    },
  }),
];
