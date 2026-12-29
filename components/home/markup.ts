// Burrow homepage. Copy lives here; behaviour in initHome.ts; styles in app/home.css.
// Every ad image on this page is a real output of Burrow's templates (public/images/home/*.jpg),
// made for example brands (fizzi, strd, glowe, scoop'd).
import { reviewsHtml } from "@/lib/content/reviews";
import { TOOLS } from "@/lib/tools/list";
import { BUNNY_SVG } from "@/lib/content/bunny";

const img = (id: string, alt: string, extra = "") => `<img src="/images/home/${id}.jpg" alt="${alt}" loading="lazy" width="480" height="600"${extra}>`;
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// A small side-view bunny that hops along the footer
const HOPPER = `<svg class="hopper-svg" viewBox="0 0 120 92" aria-hidden="true"><circle cx="20" cy="58" r="8" fill="#fff" stroke="#17110D" stroke-width="3"/><ellipse cx="38" cy="77" rx="15" ry="8" fill="#fff" stroke="#17110D" stroke-width="3"/><ellipse cx="50" cy="58" rx="30" ry="22" fill="#fff" stroke="#17110D" stroke-width="3"/><ellipse cx="74" cy="80" rx="8" ry="4.5" fill="#fff" stroke="#17110D" stroke-width="3"/><g class="h-ears"><g transform="rotate(-24 76 18)"><ellipse cx="76" cy="18" rx="5.5" ry="17" fill="#fff" stroke="#17110D" stroke-width="3"/><ellipse cx="76" cy="19" rx="2.4" ry="11" fill="#FFB8C9"/></g><g transform="rotate(-6 88 16)"><ellipse cx="88" cy="16" rx="5.5" ry="17" fill="#fff" stroke="#17110D" stroke-width="3"/><ellipse cx="88" cy="17" rx="2.4" ry="11" fill="#FFB8C9"/></g></g><circle cx="84" cy="42" r="17" fill="#fff" stroke="#17110D" stroke-width="3"/><circle cx="90" cy="39" r="2.8" fill="#17110D"/><ellipse cx="100" cy="44" rx="2.6" ry="2" fill="#FF8FA8"/><circle cx="88" cy="49" r="3.4" fill="#FFC2D1"/></svg>`;
const FLAMES = (n: number) => `<div class="burner" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="fl" style="--d:${(i * 0.13).toFixed(2)}s"></i>`).join("")}</div>`;
const LOGO = `<a class="logo" href="#top" aria-label="Burrow home"><img src="/burrow-mark.svg" alt="" width="34" height="34">Burrow</a>`;

// A "typical AI ad": the same gradient, floating bottle and line every tool makes
const GAD_HUES = [["#B9A7FF", "#F7B5D6"], ["#9FD3F7", "#C8B6FF"], ["#F9C3A9", "#F5A8C7"], ["#B6E3D0", "#A9C9F5"], ["#F3B6E1", "#BDB4FF"], ["#C9B8FF", "#FFD1B5"], ["#A8D8F0", "#F2B8D8"], ["#F6C1C9", "#C3B5F7"], ["#BFD9FF", "#E7B6F2"]];
const GAD_LINES = ["Elevate your routine ✨", "Unlock your glow ✨", "Elevate your journey ✨", "Discover the difference ✨", "Elevate your everyday ✨", "Your glow, elevated ✨", "Elevate your self-care ✨", "Experience luxury ✨", "Elevate your vibe ✨"];
const gad = (i: number) => `<div class="gad" style="--a:${GAD_HUES[i % 9][0]};--b:${GAD_HUES[i % 9][1]}"><i></i><b>${GAD_LINES[i % 9]}</b><span>Shop now</span></div>`;

/* ── intro: a bunny digs its Burrow and ads fly out like dirt; the wordmark rises from the ground; the Burrow opens into the site ── */
const DIG = ["sticky-note", "price-drop", "whatsapp-chat", "missing-poster", "stat-hero", "receipt", "billboard", "notes-app", "wanted-poster", "tweet-review", "ig-comments", "battery"];
const BUNNY = BUNNY_SVG.replace('class="bunny-real"', 'class="i-bunny bunny-real"');
const fling = (i: number, n: number) => {
  const t = i / (n - 1); // spread from far left to a little right of the hole
  return `--x:${(-78 + t * 100).toFixed(1)}vw;--py:${(-30 - ((i * 37) % 22)).toFixed(1)}vh;--r:${(i % 2 ? 1 : -1) * (60 + ((i * 47) % 200))}deg;--d:${(0.75 + i * 0.13).toFixed(2)}s`;
};
const DIRT = Array.from({ length: 18 }, (_, i) => `<i class="dirt" style="--x:${(-30 + ((i * 53) % 60)).toFixed(0)}vw;--py:${(-10 - ((i * 29) % 22)).toFixed(0)}vh;--r:0deg;--d:${(0.6 + i * 0.1).toFixed(2)}s;--s:${8 + (i % 4) * 4}px"></i>`).join("");
const INTRO = `<div class="intro" id="intro" aria-hidden="true">
  <button class="intro-skip" type="button" tabindex="-1">Skip</button>
  <div class="i-glow"></div>
  <div class="i-word"><span class="i-mask">${"Burrow".split("").map((c, i) => `<b style="--i:${i}">${c}</b>`).join("")}<b class="dot" style="--i:6">.</b></span></div>
  <div class="i-ground"></div>
  <p class="i-tag">the marketing suite that hops ahead</p>
  <div class="i-hole">
    <i class="rim"></i>
    <div class="i-bun">${BUNNY}</div>
    <div class="i-dig">${DIG.map((id, i) => `<img src="/images/home/${id}.jpg" alt="" style="${fling(i, DIG.length)}">`).join("")}${DIRT}</div>
  </div>
  <div class="i-count">digging the Burrow <span id="intro-count">00</span>%</div>
</div>`;

const FEED: string[] = ["g", "g", "search-autocomplete", "g", "whatsapp-chat", "g", "g", "sticky-note", "g", "g", "g"];
let gi = 0;
const post = (k: string) => k === "g"
  ? `<div class="post"><div class="p-head"><i></i><span><b>brand${++gi}</b> · Sponsored</span></div><div class="p-img">${gad(gi)}</div><div class="p-act">♡ &nbsp;💬 &nbsp;➤</div></div>`
  : `<div class="post ours"><div class="p-head"><i class="o"></i><span><b>${k === "whatsapp-chat" ? "strd" : "fizzi"}</b> · Sponsored</span></div><div class="p-img">${img(k, "Ad made with Burrow")}<span class="like">♥</span><span class="stop">thumb stopped</span></div><div class="p-act">♥ &nbsp;💬 &nbsp;➤</div></div>`;

// ── the suite: Spy (Burrow Ad Library), Make (ads + product photos), Test (Burrow Ads Manager)
const SPY_ADS: [string, number, string][] = [["stat-hero", 63, "fizzi"], ["whatsapp-chat", 41, "strd"], ["sticky-note", 9, "glowe"], ["receipt", 52, "scoop'd"], ["tweet-review", 4, "fizzi"], ["battery", 33, "strd"]];
const spyCard = ([id, days, brand]: [string, number, string], i: number) => `<div class="sa${days >= 30 ? " win" : ""}" style="--i:${i}"><div class="sa-img">${img(id, "")}</div><div class="sa-meta"><b>${brand}</b><span>running <em data-days="${days}">0</em> days</span></div>${days >= 30 ? `<span class="sa-fire">🔥 winner</span>` : ""}</div>`;
const TEST_ROWS: [string, string, number, number][] = [["stat-hero", "Stat hero · TOFU", 18400, 4.1], ["whatsapp-chat", "WhatsApp chat · MOFU", 9200, 2.6], ["receipt", "Receipt · BOFU", 12750, 1.3], ["sticky-note", "Sticky note · TOFU", 6300, 3.2]];
const testRow = ([id, name, spend, roas]: [string, string, number, number], i: number) => `<div class="tr" style="--i:${i}" data-roas="${roas}"><span class="tr-tg"><i></i></span><span class="tr-ad">${img(id, "")}<b>${name}</b></span><span class="tr-dl"><i></i>Active</span><span class="tr-n">₹${spend.toLocaleString("en-IN")}</span><span class="tr-n tr-roas">${roas.toFixed(1)}×</span><span class="tr-score"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="arc" cx="18" cy="18" r="15"/></svg><i>0</i></span><span class="tr-v"><b class="vstamp">…</b></span></div>`;
const TORTOISE = `<svg class="tort-svg" viewBox="0 0 120 70" aria-hidden="true"><ellipse cx="58" cy="40" rx="38" ry="24" fill="#9BCB7C" stroke="#17110D" stroke-width="3"/><path d="M30 38 Q58 6 86 38" fill="none" stroke="#17110D" stroke-width="2.5"/><path d="M46 22 L52 46 M70 22 L64 46 M40 40 H78" stroke="#17110D" stroke-width="2.5" fill="none"/><ellipse cx="104" cy="44" rx="13" ry="10" fill="#C9E6B0" stroke="#17110D" stroke-width="3"/><circle cx="108" cy="41" r="2.4" fill="#17110D"/><rect x="28" y="56" width="12" height="11" rx="5" fill="#C9E6B0" stroke="#17110D" stroke-width="3"/><rect x="72" y="56" width="12" height="11" rx="5" fill="#C9E6B0" stroke="#17110D" stroke-width="3"/><path d="M20 44 L10 48" stroke="#17110D" stroke-width="3" stroke-linecap="round"/></svg>`;
const LIB_ADS: [string, string, number, string][] = [["battery", "10 Nov 2026", 48, "Your energy at 4pm: 8% without, 92% with Cherry Pop"], ["billboard", "27 Nov 2026", 31, "Soda that's actually good for you."], ["ig-comments", "19 Dec 2026", 9, "4,924 likes. Bought one 6-pack, now it's 3 a month 😭"]];
const EARLY = (tool: string, label: string) => `<form class="early" data-tool="${tool}" autocomplete="off"><label class="sr" for="ea-${tool}">Your email</label><input id="ea-${tool}" type="email" name="email" placeholder="you@brand.com" required><button class="btn" type="submit">${label} <span aria-hidden="true">→</span></button><p class="early-msg" role="status"></p></form>`;

const FAQ: [string, string][] = [
  ["What's in Burrow?", "Three tools in one loop. Spy (Burrow Ad Library) shows every ad your competitors run and which ones are winning. Make turns a product link into Meta ads and product photos. Analyze (Burrow Ads Manager) scores your live ads and tells you what to kill, fix or scale."],
  ["Is spying on competitors legal?", "Yes. Meta's Ad Library is public: anyone can see any page's ads. Burrow just makes it fast, and shows you what's been running longest."],
  ["Will my ads look AI-made?", "No. Burrow uses your real product photo and formats that look like real posts: notes, chats, receipts, comments."],
  ["How do credits work?", "One balance for the whole suite. An AI image is 2 credits. Templates, resizes, small edits and the free tools cost nothing."],
  ["Do you post anything to my accounts?", "Never. You download your ads and upload them yourself. Analyze suggests what to kill, fix or scale; you decide."],
  ["Do I need design skills?", "No. Paste your product link, pick a format, and Burrow does the layout, copy and sizes. You can still tweak any word."],
  ["Which languages can my ads be in?", "English, Hinglish and Hindi."],
  ["Can I cancel any time?", "Yes. Upgrade, downgrade or cancel whenever you like. No lock-in."],
];

const GALLERY_A = ["sticky-note", "whatsapp-chat", "missing-poster", "receipt", "notes-app", "stat-hero", "overstock-news", "tweet-review", "battery", "wanted-poster", "advertorial"];
const GALLERY_B = ["ig-comments", "apology-letter", "billboard", "venn", "lock-screen", "red-flags", "guarantee", "hype-vs-real", "shipping-label", "ingredient-callout", "meme-caption"];
const row = (ids: string[]) => [...ids, ...ids].map((id, i) => `<figure${i >= ids.length ? ' aria-hidden="true"' : ""}>${img(id, i >= ids.length ? "" : "Example ad made with Burrow")}</figure>`).join("");

// The hero headline. Three short lines: the scribble underlines one word, the lime marker another.
const HEADLINE = `<span class="hl on"><span class="ln"><span class="w">The</span> <span class="w scrib">catalyst<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16 C60 6 120 22 180 12 S270 8 296 14"/></svg></span></span> <span class="ln"><span class="w">your</span> <span class="w">D2C</span> <span class="w">brand</span></span> <span class="ln"><span class="w">was</span> <span class="w mark">missing.</span></span></span>`;

export const markup = `
<div class="bw" id="top">
${INTRO}
<header class="nav" id="nav">
  <div class="nav-in">
    ${LOGO}
    <nav class="links" aria-label="Main">
      <a href="#suite">The suite</a>
      <a href="/templates">Templates</a>
      <a href="/tools">Free tools</a>
      <a href="#pricing">Pricing</a>
      <span id="nav-cta"><a class="btn sm" href="/make">Start free</a></span>
    </nav>
  </div>
</header>

<main>
<!-- HERO: a phone feed where thumbs scroll past AI ads and stop on Burrow ads -->
<section class="hero" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="pill r"><span>new</span> Spy and Analyze Chrome extensions, early access 🐇</p>
      <h1>
        ${HEADLINE}
      </h1>
      <p class="sub r">Burrow is the marketing suite for Indian D2C. Spy on the ads your competitors are winning with, make yours in seconds, and know which ones to scale.</p>
      <form class="start r" id="start" autocomplete="off">
        <label class="sr" for="site">Your website or product link</label>
        <input id="site" name="site" type="text" inputmode="url" placeholder="yourbrand.com" required>
        <button class="btn" type="submit">Make my ads <span aria-hidden="true">→</span></button>
      </form>
    </div>
    <div class="hero-visual r" id="hv" data-s="0" aria-label="The three Burrow tools, one after another: spying on a competitor in Meta's Ad Library, making an ad, and Analyze tagging every ad in Ads Manager">
      <div class="phone">
        <!-- 1. Spy: Meta's Ad Library on the phone; Burrow slides in with its read -->
        <div class="scr s-spy">
          <div class="sb"><b>9:41</b><span><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2" width="3" height="10" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="2" y="2" width="16" height="8" rx="1.5"/><rect x="23.5" y="4" width="2" height="4" rx="1"/></svg></span></div>
          <div class="url">🔒 facebook.com/ads/library</div>
          <div class="ml-top"><b>Ad Library</b><span class="ml-q">🔍 fizzi</span></div>
          <div class="ml-card">
            <div class="ml-st"><i></i>Active <span>Library ID: 881204</span></div>
            <p class="ml-date">Started running on 10 Nov 2026 · Platforms ● ● ●</p>
            <div class="ml-pg"><span class="ml-av">f</span><b>fizzi</b><em>Sponsored</em></div>
            <p class="ml-body">Your energy at 4pm: 8% without, 92% with Cherry Pop 🍒</p>
            <div class="ml-img">${img("battery", "")}</div>
            <div class="ml-link"><span><small>FIZZI.IN</small>Cherry Pop Soda</span><em>Shop now</em></div>
          </div>
          <div class="bp">
            <div class="bp-h"><img src="/burrow-mark.svg" alt="" width="20" height="20"><b>Burrow</b><span>spy report</span></div>
            <p class="bp-win">🔥 Winner: live for <b>48 days</b>. It's making them money.</p>
            <p class="bp-row"><span>Hook</span>“Your energy at 4pm”</p>
            <p class="bp-row"><span>Offer</span>25% off till Sunday</p>
            <span class="bp-btn">✨ Make my version</span>
          </div>
        </div>
        <!-- 2. Make: your ad, live in the feed, the likes rolling in -->
        <div class="scr s-make">
          <div class="sb"><b>9:41</b><span><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2" width="3" height="10" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="2" y="2" width="16" height="8" rx="1.5"/><rect x="23.5" y="4" width="2" height="4" rx="1"/></svg></span></div>
          <div class="ig-top"><b>Home</b><span><i><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.8 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.5h2c.8-1.3 2.3-2.5 4.4-2.5 3.6 0 5.8 3.8 4.2 7.3C19.5 16.4 12 21 12 21z"/></svg></i><i>✈</i></span></div>
          <div class="ig-h"><span class="ig-av">f</span><p><b>fizzi</b><small>Sponsored</small></p><i>⋯</i></div>
          <div class="ig-img">${img("wanted-poster", "")}<span class="ig-burst"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.8 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.5h2c.8-1.3 2.3-2.5 4.4-2.5 3.6 0 5.8 3.8 4.2 7.3C19.5 16.4 12 21 12 21z"/></svg></span></div>
          <div class="ig-cta">Shop now <b>›</b></div>
          <div class="ig-act"><i class="ig-like"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.8 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.5h2c.8-1.3 2.3-2.5 4.4-2.5 3.6 0 5.8 3.8 4.2 7.3C19.5 16.4 12 21 12 21z"/></svg></i><i>💬</i><i>✈</i><i class="ig-save">🔖</i></div>
          <p class="ig-likes"><b id="ig-n">2,341</b> likes</p>
          <p class="ig-cap"><b>fizzi</b> WANTED: one soda that tastes like actual cherries. Reward: 25% off 🍒</p>
          <p class="ig-com">View all 184 comments</p>
          <div class="ig-float" aria-hidden="true"><i><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.8 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.5h2c.8-1.3 2.3-2.5 4.4-2.5 3.6 0 5.8 3.8 4.2 7.3C19.5 16.4 12 21 12 21z"/></svg></i><i><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.8 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.5h2c.8-1.3 2.3-2.5 4.4-2.5 3.6 0 5.8 3.8 4.2 7.3C19.5 16.4 12 21 12 21z"/></svg></i><i><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.8 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.5h2c.8-1.3 2.3-2.5 4.4-2.5 3.6 0 5.8 3.8 4.2 7.3C19.5 16.4 12 21 12 21z"/></svg></i></div>
          <span class="ig-made"><img src="/burrow-mark.svg" alt="" width="14" height="14">Made with Burrow in 9s</span>
        </div>
        <!-- 3. Analyze: Meta Ads Manager; Burrow tags every ad -->
        <div class="scr s-ana">
          <div class="sb"><b>9:41</b><span><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2" width="3" height="10" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor"/><rect x="2" y="2" width="16" height="8" rx="1.5"/><rect x="23.5" y="4" width="2" height="4" rx="1"/></svg></span></div>
          <div class="amm-top"><span>☰</span><b>Ads Manager</b><span>🔔</span></div>
          <div class="amm-acct"><span>fizzi · Ad account ▾</span><span>Last 7 days ▾</span></div>
          <div class="amm-tabs"><span>Campaigns</span><span>Ad sets</span><span class="on">Ads</span></div>
          ${([["stat-hero", "Stat hero · TOFU", "18,400", "4.1", "312", "s", "SCALE ↑", 86], ["whatsapp-chat", "WhatsApp chat · MOFU", "9,200", "2.6", "118", "f", "FIX", 61], ["receipt", "Receipt · BOFU", "12,750", "1.3", "41", "k", "KILL", 24]] as [string, string, string, string, string, string, string, number][]).map(([id, n, sp, ro, res, v, lab, sc], i) => `<div class="amm-row" style="--i:${i}"><span class="amm-th">${img(id, "")}</span><div class="amm-mid"><b>${n}</b><p>₹${sp} spent · <em class="${v}">${ro}× ROAS</em> · ${res} results</p><span class="amm-chip ${v}"><img src="/burrow-mark.svg" alt="" width="12" height="12">${lab} · ${sc}</span></div><span class="amm-tg"><i></i></span></div>`).join("")}
          <div class="bp bp-ana">
            <div class="bp-h"><img src="/burrow-mark.svg" alt="" width="20" height="20"><b>Burrow</b><span>ad analysis</span></div>
            <p class="bp-win">Stat hero is beating your 2.5× target. <b>Scale it.</b></p>
            <p class="bp-row"><span>Do</span>Raise budget 20% today. Move ₹12,750 from Receipt.</p>
          </div>
        </div>
      </div>
      <ol class="steps3" aria-hidden="true">
        <li class="st st0"><i>🔍</i><span><b>Spy</b>Found a winner: 48 days live</span><em>✓</em><u></u></li>
        <li class="st st1"><i>✨</i><span><b>Make</b>Your version, ready in 9s</span><em>✓</em><u></u></li>
        <li class="st st2"><i>📊</i><span><b>Analyze</b>ROAS 4.1× · SCALE ↑</span><em>✓</em><u></u></li>
      </ol>
      <div class="hv-dots" role="tablist" aria-label="Show a tool"><button type="button" data-k="0" aria-label="Spy"></button><button type="button" data-k="1" aria-label="Make"></button><button type="button" data-k="2" aria-label="Analyze"></button></div>
    </div>
  </div>
  <div class="tickers" aria-hidden="true">
    <div class="tk tk1"><div class="tk-in">${Array(2).fill("<span>Full marketing suite</span><span>Spy, legally</span><span>Ideas to ads in seconds</span><span>Kill · Fix · Scale</span><span>Built for Indian D2C</span><span>No AI slop</span><span>Diwali to all-season</span>").join("")}</div></div>
    <div class="tk tk2"><div class="tk-in">${Array(2).fill("<span>Ad Library spy</span><span>Static ad maker</span><span>Analyze in Ads Manager</span><span>TOFU · MOFU · BOFU</span><span>1:1 · 4:5 · 9:16</span><span>Your real product, never redrawn</span>").join("")}</div></div>
  </div>
</section>


<!-- SUITE: three tools that hand off to each other -->
<section class="sec suite" id="suite" data-bg="#17110D" data-fg="#FFFFFF">
  <div class="wrap">
    <div class="head r"><p class="eyebrow">the Burrow suite</p><h2>Everything a marketer <em>needs.</em></h2><p class="lede">Three tools that work as one loop: see what's winning, make your own version, then keep only what makes money.</p></div>
    <div class="suite-grid">
      <div class="loop r" aria-hidden="true">
        <svg viewBox="0 0 360 360" class="loop-ring"><circle cx="180" cy="180" r="140"/><circle class="loop-dash" cx="180" cy="180" r="140"/></svg>
        <span class="node n-spy"><i>🔍</i>Spy</span>
        <span class="node n-make"><i>✨</i>Make</span>
        <span class="node n-test"><i>📊</i>Analyze</span>
        <div class="loop-bun">${HOPPER}</div>
        <p class="loop-mid"><span>find it, make it,<br><em>prove it.</em></span></p>
      </div>
      <div class="tunnels three">
        <a class="tun r" href="/suite/spy" style="--c:#FFC21A"><span class="tun-n">1</span><div><span class="tun-tag">Chrome extension · early access</span><h3>Spy <small>Burrow Ad Library</small></h3><p>See every ad your competitors run on Meta, and which ones have been winning for weeks.</p></div><span class="tun-go" aria-hidden="true">→</span></a>
        <a class="tun r" href="/suite/make" style="--c:#D7FF3A"><span class="tun-n">2</span><div><span class="tun-tag live">Live now</span><h3>Make <small>static ad maker</small></h3><p>Turn one product link into scroll-stopping ads and studio product photos.</p></div><span class="tun-go" aria-hidden="true">→</span></a>
        <a class="tun r" href="/suite/analyze" style="--c:#FF8CC6"><span class="tun-n">3</span><div><span class="tun-tag">Chrome extension · early access</span><h3>Analyze <small>Burrow Ads Manager</small></h3><p>Every live ad scored against your target. Kill, fix or scale, with the reason why.</p></div><span class="tun-go" aria-hidden="true">→</span></a>
      </div>
    </div>
  </div>
</section>

<!-- SPY: Meta's Ad Library as it really looks, with Burrow's flags on each ad and its report docked on the right -->
<section class="sec spy" id="spy" data-bg="#FFF3CC" data-fg="#17110D">
  <div class="wrap">
    <div class="head r center spy3-head">
      <p class="eyebrow">spy · Burrow Ad Library</p>
      <h2>POV: you've hired a spy <em>on your competitors.</em></h2>
      <p class="lede">Open any brand in Meta's Ad Library. Burrow flags their winning ads,<br class="br-d"> pulls out the hook and offer, and turns them into your next ad.</p><a class="see-how" href="/suite/spy">See how Spy works →</a>
    </div>
    <div class="lib r" id="spy-ui" aria-label="Meta Ad Library showing a competitor's ads, with Burrow's winner flags on each ad and the Burrow spy report docked on the right">
      <div class="lib-top"><i></i><i></i><i></i><span>facebook.com/ads/library/?country=IN&amp;q=<b>fizzi</b></span></div>
      <div class="lib-body">
        <div class="lib-main">
          <div class="fb-bar"><span class="fb-logo"><b>Ad Library</b></span><span class="fb-links">Ad Library Report · Ad Library API · Branded content</span></div>
          <div class="fb-search"><span class="fb-sel">India ▾</span><span class="fb-sel">All ads ▾</span><span class="fb-q">🔍 fizzi</span></div>
          <div class="fb-meta"><b>~6 results</b><span>These results include ads that match your keyword search.</span><span class="fb-f">Filters</span><span class="fb-f">Sort by ▾</span></div>
          <div class="lib-grid">${LIB_ADS.map(([id, d, days, t], i) => `<article class="la${days >= 30 ? " win" : ""}" style="--i:${i}">
            ${days >= 30 ? `<span class="la-flag"><img src="/burrow-mark.svg" alt="" width="14" height="14">🔥 Winner · ${days} days live</span>` : `<span class="la-flag new"><img src="/burrow-mark.svg" alt="" width="14" height="14">Testing · ${days} days</span>`}
            <div class="la-head"><p class="ml-st"><i></i>Active</p><p class="la-d">Library ID: ${881204 + i * 3917}${i}</p><p class="la-d">Started running on ${d}</p><p class="la-d la-pl">Platforms <s></s><s></s><s></s><s></s></p><span class="ml-btn">See ad details</span></div>
            <div class="la-ad"><div class="ml-pg"><span class="ml-av">f</span><b>fizzi</b><em>Sponsored</em></div><p class="la-t">${t}</p><div class="la-img">${img(id, "")}</div><div class="la-link"><span><small>FIZZI.IN</small><b>Cherry Pop Soda</b></span><em>Shop now</em></div></div>
          </article>`).join("")}</div>
        </div>
        <aside class="lib-side">
          <div class="ls-bar"><img src="/burrow-mark.svg" alt="" width="20" height="20"><b>Burrow</b><span>spy report</span><i aria-hidden="true">×</i></div>
          <p class="ls-brand"><b>fizzi</b> · 6 active ads</p>
          <div class="ls-stat"><span><b data-days="3">0</b> winners</span><span><b data-days="48">0</b> days, longest</span></div>
          <p class="ls-k">Running the longest</p>
          <div class="ls-bars"><p><span>Battery</span><i style="--w:100%"></i><b>48d</b></p><p><span>Billboard</span><i style="--w:65%"></i><b>31d</b></p><p><span>Wanted poster</span><i style="--w:54%"></i><b>26d</b></p></div>
          <p class="ls-k">Hook that works</p><p class="ls-q">“Your energy at 4pm: 8% → 92%”</p>
          <p class="ls-k">Offer they push</p><p class="ls-q">25% off · till Sunday</p>
          <span class="bp-btn">✨ Make my version</span>
        </aside>
      </div>
    </div>
    <div class="spy3-foot r">
      <ul class="pts3"><li><b>🔥 Winners flagged</b>Ads live 30+ days are the ones making money.</li><li><b>🪝 Hooks and offers pulled out</b>No more screenshotting and guessing.</li><li><b>✨ Make my version</b>One click sends it to Make with your product.</li></ul>
      ${EARLY("ad-library", "Get early access")}
    </div>
  </div>
</section>

<!-- PROBLEM: spot the AI ad -->
<section class="sec" id="problem" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap thumb">
    <div class="thumb-copy r">
      <p class="eyebrow">make · the thumb test</p>
      <h2>Most ads get scrolled past. <em>Yours get the stop.</em></h2>
      <p class="lede">AI ads all look the same, so thumbs skip them on sight. Burrow makes ads that look like real posts people read: a chat, a receipt, a note.</p>
      <ul class="thumb-tags"><li>❌ Pastel gradients</li><li>❌ Floating bottles</li><li>❌ “Elevate your routine ✨”</li><li class="ok">✅ Your real product, in formats people stop for</li></ul>
    </div>
    <div class="tt-lanes r" aria-label="Two feeds side by side: typical AI ads scroll past, Burrow ads make people stop">
      <div class="tt-lane tt-skip"><p class="tt-h">Typical AI ads</p><div class="tt-win"><div class="tt-in">${[0, 1, 2, 3, 5, 6].concat([0, 1, 2, 3, 5, 6]).map((i) => `<div class="tt-c">${gad(i)}<span class="tt-tag">👆 scrolled past</span></div>`).join("")}</div></div></div>
      <div class="tt-lane tt-stop"><p class="tt-h"><img src="/burrow-mark.svg" alt="" width="16" height="16">Made with Burrow</p><div class="tt-win"><div class="tt-in">${["notes-app", "whatsapp-chat", "receipt", "sticky-note"].concat(["notes-app", "whatsapp-chat", "receipt", "sticky-note"]).map((id) => `<div class="tt-c">${img(id, "")}<span class="tt-tag">✋ stopped · ❤️ saved</span></div>`).join("")}</div></div></div>
    </div>
  </div>
</section>

<!-- HOW: link in, ads out. Pinned on desktop; the background changes with each step -->
<section class="how" id="how" data-bg="#EAF6FF" data-fg="#17110D">
  <div class="how-pin"><div class="wrap">
    <div class="head r"><p class="eyebrow">make: how it works</p><h2>Ideas to ads. <em>In seconds.</em></h2><p class="lede">Paste a product link or a photo. Get Meta ads, studio product photos and ready-made scenes. No designer, no brief, no “bas ek chhota sa change” at 11pm.</p><a class="see-how" href="/suite/make">See how Make works →</a></div>
    <div class="machine r" id="machine">
      <div class="m-step">
        <div class="m-url"><span>🔗</span><b id="m-type"></b><i class="caret"></i></div>
        <p><b>01</b> Paste your product link</p>
      </div>
      <div class="m-arrow" aria-hidden="true"><svg viewBox="0 0 120 30"><path d="M2 15 H108 M96 5 L110 15 L96 25"/></svg></div>
      <div class="m-step">
        <div class="m-box"><img src="/burrow-mark.svg" alt="" width="46" height="46"><span class="m-chips"><i>🎨 Your colours</i><i>🔤 Your logo</i><i>✍️ Hooks</i></span><span class="m-bar"><i></i></span></div>
        <p><b>02</b> Burrow learns your brand and writes the ads</p>
      </div>
      <div class="m-arrow" aria-hidden="true"><svg viewBox="0 0 120 30"><path d="M2 15 H108 M96 5 L110 15 L96 25"/></svg></div>
      <div class="m-step">
        <div class="m-out">${img("stat-hero", "", ' class="o1"')}${img("battery", "", ' class="o2"')}${img("three-reasons", "", ' class="o3"')}</div>
        <p><b>03</b> Download them in every size</p>
      </div>
    </div>
    <div class="how-dots" aria-hidden="true"><i></i><i></i><i></i></div>
  </div></div>
</section>

<!-- FUNNEL: sticky stack of stages -->
<section class="sec" id="funnel" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap">
    <div class="head r"><p class="eyebrow">one product, whole funnel</p><h2>One sneaker. <em>Three moods.</em></h2><p class="lede">Strangers, comparers and almost-buyers need three different ads. Burrow makes all three.</p></div>
    <div class="stack">
      <article class="sc" style="--i:0;--c:#FFC2E2;--heat:20%"><div class="sc-copy"><div class="sc-top"><span class="sc-big">TOFU</span><span class="sc-who">🥶 never heard of you</span></div><h3>Make strangers stop.</h3><p>For people who've never heard of you. An ad that feels like a post from a friend, not a brand.</p><div class="sc-hooks"><b>hooks Burrow writes</b><span>“Calling everyone who walks 10k steps”</span><span>“Why Bengaluru is switching”</span></div><div class="sc-meter"><span>buying intent</span><i><b></b></i></div></div><div class="sc-ads">${img("audience-callout", "TOFU ad")}${img("advertorial", "TOFU ad")}</div></article>
      <article class="sc" style="--i:1;--c:#FFE07A;--heat:58%"><div class="sc-copy"><div class="sc-top"><span class="sc-big">MOFU</span><span class="sc-who">🤔 comparing options</span></div><h3>Make them believe.</h3><p>For people comparing you with three other tabs. Proof, side-by-sides and real reviews.</p><div class="sc-hooks"><b>hooks Burrow writes</b><span>“I’ve bought 5 ‘comfy’ sneakers…”</span><span>“Looks good. Feels like nothing.”</span></div><div class="sc-meter"><span>buying intent</span><i><b></b></i></div></div><div class="sc-ads">${img("review-hero", "MOFU ad")}${img("venn", "MOFU ad")}</div></article>
      <article class="sc" style="--i:2;--c:#E6FF8A;--heat:92%"><div class="sc-copy"><div class="sc-top"><span class="sc-big">BOFU</span><span class="sc-who">🔥 one tap away</span></div><h3>Make them buy.</h3><p>For people with you in their cart. COD, free delivery and a reason to order today.</p><div class="sc-hooks"><b>hooks Burrow writes</b><span>“₹3,299 → ₹2,499, this week”</span><span>“Love it, or your money back”</span></div><div class="sc-meter"><span>buying intent</span><i><b></b></i></div></div><div class="sc-ads">${img("price-drop", "BOFU ad")}${img("guarantee", "BOFU ad")}</div></article>
    </div>
  </div>
</section>

<!-- GALLERY: hot off the stove -->
<section class="sec gallery" id="work" data-bg="#17110D" data-fg="#FFFFFF">
  <div class="wrap kitchen-row">
    <div class="head r"><p class="eyebrow">fresh out of the Burrow</p><h2>Hot ads, <em>served daily.</em></h2><p class="lede">Every one made from a single product link, for brands that don't exist (yet). Hover to pause.</p></div>
    <div class="kitchen r" aria-hidden="true">
      <div class="pops">${img("battery", "", ' class="popad p1"')}${img("wanted-poster", "", ' class="popad p2"')}${img("tweet-review", "", ' class="popad p3"')}</div>
      <svg class="pot" viewBox="0 0 220 120"><path class="steam s1" d="M70 10 q-10 -14 0 -28 q10 -14 0 -28"/><path class="steam s2" d="M110 6 q-10 -14 0 -28 q10 -14 0 -28"/><path class="steam s3" d="M150 10 q-10 -14 0 -28 q10 -14 0 -28"/><rect x="18" y="34" width="184" height="16" rx="8"/><path d="M28 48h164l-10 60a12 12 0 0 1-12 10H50a12 12 0 0 1-12-10z"/><rect x="4" y="52" width="26" height="10" rx="5"/><rect x="190" y="52" width="26" height="10" rx="5"/><text x="110" y="92" text-anchor="middle">Burrow</text></svg>
      ${FLAMES(7)}
      <div class="stove"></div>
    </div>
  </div>
  <div class="marquee"><div class="track">${row(GALLERY_A)}</div></div>
  <div class="marquee rev"><div class="track">${row(GALLERY_B)}</div></div>
</section>

<!-- MASALA: a spice dial -->
<section class="sec" id="masala" data-bg="#EAF8EE" data-fg="#17110D" data-m="safe">
  <div class="wrap two">
    <div class="r">
      <p class="eyebrow">your call</p>
      <h2>How spicy should <em>your ads be?</em></h2>
      <p class="lede" id="masala-text">Formats that already work in your category. Clean, clear, trusted.</p>
      <div class="dial">
        <div class="dial-flames" id="heat">${FLAMES(5)}</div>
        <input type="range" id="spice" min="0" max="100" value="10" aria-label="How spicy: safe to full masala">
        <div class="dial-labels"><span>🌶 Safe</span><span>🌶🌶 Spicy</span><span>🌶🌶🌶 Full masala</span></div>
      </div>
    </div>
    <div class="masala-ads r" id="masala-ads">
      <div class="m-set on" data-m="safe">${img("review-hero", "A customer review ad")}${img("three-reasons", "A three-reasons ad")}</div>
      <div class="m-set" data-m="spicy">${img("sticky-note", "A sticky-note ad")}${img("whatsapp-chat", "A WhatsApp chat ad")}</div>
      <div class="m-set" data-m="full">${img("missing-poster", "A missing-poster ad")}${img("wanted-poster", "A wanted-poster ad")}</div>
      <span class="m-badge" id="m-badge">SAFE</span>
    </div>
  </div>
</section>

<!-- ANALYSIS: Meta Ads Manager with Burrow's score, verdict and reason for every ad -->
<section class="sec test" id="test" data-bg="#F1ECFF" data-fg="#17110D">
  <div class="wrap">
    <div class="head r center"><p class="eyebrow">analyze · Burrow Ads Manager</p><p class="first-tag">🥇 1st ever</p><h2>The first ad analysis that works <em>inside Meta Ads Manager.</em></h2><p class="lede">No exports, no spreadsheets. Burrow adds a score and a kill, fix or scale call<br class="br-d"> to every ad, right where you already manage them.</p><a class="see-how" href="/suite/analyze">See how Analyze works →</a></div>
    <div class="amx r" id="test-ui" aria-label="Meta Ads Manager with a Burrow column: each ad gets a score and a kill, fix or scale verdict, and a panel explains the selected ad">
      <div class="lib-top"><i></i><i></i><i></i><span>adsmanager.facebook.com · <b>Ads</b></span></div>
      <div class="amx-body">
        <div class="amx-main">
          <div class="amx-tabs"><span>📁 Campaigns</span><span>▦ Ad sets</span><span class="on">▭ Ads</span><span class="amx-target">Burrow target: ROAS <b id="am-t">2.5</b>×</span></div>
          <div class="amx-tools"><span class="amx-create">+ Create</span><span>⧉ Duplicate</span><span>✎ Edit</span><span>Last 7 days ▾</span></div>
          <div class="am-head"><span>Off/On</span><span>Ad</span><span>Delivery</span><span>Amount spent</span><span>ROAS</span><span class="bcol">Burrow score</span><span class="bcol">Burrow verdict</span></div>
          ${TEST_ROWS.map(testRow).join("")}
        </div>
        <aside class="amx-side">
          <div class="bp-h"><img src="/burrow-mark.svg" alt="" width="20" height="20"><b>Burrow</b><span>ad analysis</span></div>
          <p class="ax-ad">Receipt · BOFU</p>
          <p class="ax-v" id="ax-v">Kill it, keep the idea</p>
          <p class="ls-k">Why</p><p class="ax-why" id="ax-why">ROAS 1.3× vs your 2.5×. CTR fell 38% in 5 days: the hook is tired.</p>
          <p class="ls-k">Do this</p><p class="ax-why" id="am-tip">Pause it and move ₹12,750 to stat hero. Burrow can remake it with a fresh first line.</p>
          <span class="bp-btn">✨ Remake it in Make</span>
        </aside>
      </div>
    </div>
    <div class="amx-foot r"><ul class="ticks row"><li>Scored against <b>your</b> ROAS, CPA or CTR target</li><li>Kill, fix or scale, with the reason in plain words</li><li>One click to remake a tired ad</li></ul>${EARLY("ads-manager", "Get early access")}</div>
  </div>
</section>

<!-- PRICING: what each plan includes, and what credits buy -->
<section class="sec" id="pricing" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap">
    <div class="head r center"><p class="eyebrow">pricing</p><h2>Pricing jo ad budget <em>na khaaye.</em></h2><p class="lede">Every plan gets the whole suite. Plans differ only in credits and brands.</p></div>
    <div class="pls">
      <article class="pl r" style="--t:#DDF2FF"><h3>Free</h3><p class="pl-who">To try it</p><p class="pl-p">₹0<small>forever</small></p><p class="pl-c"><b>6 credits</b> ≈ 3 AI images</p><a class="btn ghost" href="/make">Start free</a><ul class="pl-f"><li>All 3 tools to try</li><li>Every template</li><li>Unlimited text edits and resizes</li><li>1 brand analysis, 1 account check</li><li>All free marketing tools</li></ul></article>
      <article class="pl r" style="--t:#E6FF8A"><h3>Starter</h3><p class="pl-who">Solo brands</p><p class="pl-p">₹<span data-count="799">799</span><small>/month</small></p><p class="pl-c"><b>80 credits</b> ≈ 40 AI images</p><a class="btn ghost" href="/make">Choose Starter</a><ul class="pl-f"><li><b>Make:</b> AI ads and product photos</li><li><b>Spy:</b> Ad Library reports and downloads</li><li><b>Analyze:</b> kill, fix or scale on your ads</li><li>1 brand</li><li>Unlimited text edits and resizes</li></ul></article>
      <article class="pl pop r" style="--t:#FFC21A"><h3>Pro</h3><p class="pl-who">Growing brands</p><p class="pl-p">₹<span data-count="1799">1,799</span><small>/month</small></p><p class="pl-c"><b>200 credits</b> ≈ 100 AI images</p><a class="btn" href="/make">Choose Pro</a><ul class="pl-f"><li>Everything in Starter</li><li>3 brands</li><li>Competitor boards</li><li>Alerts when a rival launches a new ad</li></ul></article>
      <article class="pl r" style="--t:#FFD6EA"><h3>Agency</h3><p class="pl-who">Agencies and teams</p><p class="pl-p">₹<span data-count="4499">4,499</span><small>/month</small></p><p class="pl-c"><b>550 credits</b> ≈ 275 AI images</p><a class="btn ghost" href="/make">Choose Agency</a><ul class="pl-f"><li>Everything in Pro</li><li>10 brands</li><li>Layered export for designers</li></ul></article>
    </div>
    <div class="pl-credits r"><b>What credits buy</b><span>AI image <i>2</i></span><span>Ad Library download <i>1</i></span><span>Brand analysis <i>3</i></span><span>Account check <i>5</i></span><span>Templates, resizes, text edits <i class="free">free</i></span></div>
    <div class="pl-pass r"><span class="launch-tag">launch pass</span><b>₹119 for 7 days</b><span>Ad Library + Ads Manager for a week, and 5 ads with unlimited changes.</span><a class="btn sm" href="/make">Grab it →</a></div>
    <p class="pl-foot r">Upgrade, downgrade or cancel any time. Spy and Analyze are in early access: paid plans get them as they open.</p>
  </div>
</section>
${reviewsHtml()}

<!-- FAQ: questions alternate left and right; tap one to open its answer -->
<section class="sec" id="faq" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap">
    <div class="head r center"><p class="eyebrow">questions</p><h2>Sawaal? <em>Jawaab.</em></h2></div>
    <div class="qa">${FAQ.map(([q, a], i) => `<details class="qa-i r ${i % 2 ? "qa-r" : "qa-l"}"><summary>${esc(q)}<i aria-hidden="true">+</i></summary><p>${esc(a)}</p></details>`).join("")}</div>
    <p class="qa-more r">Something else? <a href="/contact">Write to us</a>. A real human replies.</p>
  </div>
</section>

<!-- CTA -->
<section class="cta" id="cta" data-bg="#17110D" data-fg="#FFFFFF">
  <div class="cta-rows" aria-hidden="true">
    <div class="track">${row(GALLERY_B.slice(0, 8))}</div>
    <div class="track rev">${row(GALLERY_A.slice(0, 8))}</div>
  </div>
  <div class="wrap cta-in r">
    <p class="cta-loop" aria-hidden="true"><span>Spy.</span><span>Make.</span><span>Analyze.</span><span>Repeat.</span></p>
    <h2>That's how marketers <em>win in 2027.</em></h2>
    <p>Made for marketers, by a marketer. Your first AI images are on us.</p>
    <a class="btn big" href="/make">Start free →</a>
  </div>
</section>
</main>

<footer class="ft ft2">
  <div class="wrap">
    <div class="ft2-top">
      <div class="ft2-brand">${LOGO}<p>The marketing suite for Indian D2C brands.</p><a class="btn sm" href="/make">Start free →</a></div>
      <nav aria-label="Product"><b>Product</b><a href="/suite/spy">Spy: Ad Library</a><a href="/suite/make">Make: static ads</a><a href="/suite/analyze">Analyze: Ads Manager</a><a href="/templates">Templates</a><a href="#pricing">Pricing</a></nav>
      <nav aria-label="Resources"><b>Resources</b><a href="/tools">Free tools</a><a href="#how">How it works</a><a href="#funnel">Funnel stages</a><a href="#faq">FAQ</a></nav>
      <nav aria-label="Company"><b>Company</b><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/refund">Refunds</a><a href="/data-deletion">Data deletion</a></nav>
    </div>
    <div class="word" id="word" aria-hidden="true">${"Burrow".split("").map((c, i) => `<b style="--i:${i}">${c}</b>`).join("")}<b class="dot" style="--i:6">.</b></div>
    <div class="ground" aria-hidden="true"><div class="hopper"><div class="hop">${HOPPER}</div></div></div>
    <div class="ft-bottom"><span>© 2026 Burrow Private Limited. All rights reserved.</span><span>Brands in the example ads are made up.</span></div>
  </div>
</footer>
</div>`;
