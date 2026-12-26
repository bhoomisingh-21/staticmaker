// burrow homepage. Copy lives here; behaviour in initHome.ts; styles in app/home.css.
// Every ad image on this page is a real output of burrow's templates (public/images/home/*.jpg),
// made for example brands (fizzi, strd, glowe, scoop'd).
import { reviewsHtml } from "@/lib/content/reviews";
import { TOOLS } from "@/lib/tools/list";
import { BUNNY_SVG } from "@/lib/content/bunny";

const img = (id: string, alt: string, extra = "") => `<img src="/images/home/${id}.jpg" alt="${alt}" loading="lazy" width="480" height="600"${extra}>`;
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// A small side-view bunny that hops along the footer
const HOPPER = `<svg class="hopper-svg" viewBox="0 0 120 92" aria-hidden="true"><circle cx="20" cy="58" r="8" fill="#fff" stroke="#17110D" stroke-width="3"/><ellipse cx="38" cy="77" rx="15" ry="8" fill="#fff" stroke="#17110D" stroke-width="3"/><ellipse cx="50" cy="58" rx="30" ry="22" fill="#fff" stroke="#17110D" stroke-width="3"/><ellipse cx="74" cy="80" rx="8" ry="4.5" fill="#fff" stroke="#17110D" stroke-width="3"/><g class="h-ears"><g transform="rotate(-24 76 18)"><ellipse cx="76" cy="18" rx="5.5" ry="17" fill="#fff" stroke="#17110D" stroke-width="3"/><ellipse cx="76" cy="19" rx="2.4" ry="11" fill="#FFB8C9"/></g><g transform="rotate(-6 88 16)"><ellipse cx="88" cy="16" rx="5.5" ry="17" fill="#fff" stroke="#17110D" stroke-width="3"/><ellipse cx="88" cy="17" rx="2.4" ry="11" fill="#FFB8C9"/></g></g><circle cx="84" cy="42" r="17" fill="#fff" stroke="#17110D" stroke-width="3"/><circle cx="90" cy="39" r="2.8" fill="#17110D"/><ellipse cx="100" cy="44" rx="2.6" ry="2" fill="#FF8FA8"/><circle cx="88" cy="49" r="3.4" fill="#FFC2D1"/></svg>`;
const FLAMES = (n: number) => `<div class="burner" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="fl" style="--d:${(i * 0.13).toFixed(2)}s"></i>`).join("")}</div>`;
const LOGO = `<a class="logo" href="#top" aria-label="burrow home"><img src="/burrow-mark.svg" alt="" width="34" height="34">burrow</a>`;

// A "typical AI ad": the same gradient, floating bottle and line every tool makes
const GAD_HUES = [["#B9A7FF", "#F7B5D6"], ["#9FD3F7", "#C8B6FF"], ["#F9C3A9", "#F5A8C7"], ["#B6E3D0", "#A9C9F5"], ["#F3B6E1", "#BDB4FF"], ["#C9B8FF", "#FFD1B5"], ["#A8D8F0", "#F2B8D8"], ["#F6C1C9", "#C3B5F7"], ["#BFD9FF", "#E7B6F2"]];
const GAD_LINES = ["Elevate your routine ✨", "Unlock your glow ✨", "Elevate your journey ✨", "Discover the difference ✨", "Elevate your everyday ✨", "Your glow, elevated ✨", "Elevate your self-care ✨", "Experience luxury ✨", "Elevate your vibe ✨"];
const gad = (i: number) => `<div class="gad" style="--a:${GAD_HUES[i % 9][0]};--b:${GAD_HUES[i % 9][1]}"><i></i><b>${GAD_LINES[i % 9]}</b><span>Shop now</span></div>`;

/* ── intro: a bunny digs its burrow and ads fly out like dirt; the wordmark rises from the ground; the burrow opens into the site ── */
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
  <div class="i-word"><span class="i-mask">${"burrow".split("").map((c, i) => `<b style="--i:${i}">${c}</b>`).join("")}<b class="dot" style="--i:6">.</b></span></div>
  <div class="i-ground"></div>
  <p class="i-tag">the marketing suite that hops ahead</p>
  <div class="i-hole">
    <i class="rim"></i>
    <div class="i-bun">${BUNNY}</div>
    <div class="i-dig">${DIG.map((id, i) => `<img src="/images/home/${id}.jpg" alt="" style="${fling(i, DIG.length)}">`).join("")}${DIRT}</div>
  </div>
  <div class="i-count">digging the burrow <span id="intro-count">00</span>%</div>
</div>`;

const FEED: string[] = ["g", "g", "search-autocomplete", "g", "whatsapp-chat", "g", "g", "sticky-note", "g", "g", "g"];
let gi = 0;
const post = (k: string) => k === "g"
  ? `<div class="post"><div class="p-head"><i></i><span><b>brand${++gi}</b> · Sponsored</span></div><div class="p-img">${gad(gi)}</div><div class="p-act">♡ &nbsp;💬 &nbsp;➤</div></div>`
  : `<div class="post ours"><div class="p-head"><i class="o"></i><span><b>${k === "whatsapp-chat" ? "strd" : "fizzi"}</b> · Sponsored</span></div><div class="p-img">${img(k, "Ad made with burrow")}<span class="like">♥</span><span class="stop">thumb stopped</span></div><div class="p-act">♥ &nbsp;💬 &nbsp;➤</div></div>`;

// ── the suite: Spy (burrow Ad Library), Make (ads + product photos), Test (burrow Ads Manager)
const SPY_ADS: [string, number, string][] = [["stat-hero", 63, "fizzi"], ["whatsapp-chat", 41, "strd"], ["sticky-note", 9, "glowe"], ["receipt", 52, "scoop'd"], ["tweet-review", 4, "fizzi"], ["battery", 33, "strd"]];
const spyCard = ([id, days, brand]: [string, number, string], i: number) => `<div class="sa${days >= 30 ? " win" : ""}" style="--i:${i}"><div class="sa-img">${img(id, "")}</div><div class="sa-meta"><b>${brand}</b><span>running <em data-days="${days}">0</em> days</span></div>${days >= 30 ? `<span class="sa-fire">🔥 winner</span>` : ""}</div>`;
const TEST_ROWS: [string, string, number, number][] = [["stat-hero", "Stat hero · TOFU", 18400, 4.1], ["whatsapp-chat", "WhatsApp chat · MOFU", 9200, 2.6], ["receipt", "Receipt · BOFU", 12750, 1.3], ["sticky-note", "Sticky note · TOFU", 6300, 3.2]];
const testRow = ([id, name, spend, roas]: [string, string, number, number], i: number) => `<div class="tr" style="--i:${i}" data-roas="${roas}"><span class="tr-ad">${img(id, "")}<b>${name}</b></span><span class="tr-n">₹${spend.toLocaleString("en-IN")}</span><span class="tr-n tr-roas">${roas.toFixed(1)}×</span><span class="tr-score"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="arc" cx="18" cy="18" r="15"/></svg><i>0</i></span><span class="tr-v"><b class="vstamp">…</b></span></div>`;
const TORTOISE = `<svg class="tort-svg" viewBox="0 0 120 70" aria-hidden="true"><ellipse cx="58" cy="40" rx="38" ry="24" fill="#9BCB7C" stroke="#17110D" stroke-width="3"/><path d="M30 38 Q58 6 86 38" fill="none" stroke="#17110D" stroke-width="2.5"/><path d="M46 22 L52 46 M70 22 L64 46 M40 40 H78" stroke="#17110D" stroke-width="2.5" fill="none"/><ellipse cx="104" cy="44" rx="13" ry="10" fill="#C9E6B0" stroke="#17110D" stroke-width="3"/><circle cx="108" cy="41" r="2.4" fill="#17110D"/><rect x="28" y="56" width="12" height="11" rx="5" fill="#C9E6B0" stroke="#17110D" stroke-width="3"/><rect x="72" y="56" width="12" height="11" rx="5" fill="#C9E6B0" stroke="#17110D" stroke-width="3"/><path d="M20 44 L10 48" stroke="#17110D" stroke-width="3" stroke-linecap="round"/></svg>`;
const EARLY = (tool: string, label: string) => `<form class="early" data-tool="${tool}" autocomplete="off"><label class="sr" for="ea-${tool}">Your email</label><input id="ea-${tool}" type="email" name="email" placeholder="you@brand.com" required><button class="btn" type="submit">${label} <span aria-hidden="true">→</span></button><p class="early-msg" role="status"></p></form>`;

const FAQ: [string, string][] = [
  ["What's in burrow?", "Three tools that work as one loop. Spy (burrow Ad Library) shows every ad your competitors run on Meta and which ones are winning. Make turns a product link or photo into Meta ads and studio product photos. Test (burrow Ads Manager) scores your live ads and tells you which to kill, fix or scale. Plus free tools for hooks, audiences, ROAS and more."],
  ["Is spying on competitors legal?", "Yes. Meta's Ad Library is public: anyone can see the ads any page is running. burrow just makes it fast: sorting, filtering, showing what's been running longest, and pulling out the offers and hooks."],
  ["How do the Spy and Test tools work?", "They're a Chrome extension that works right inside Meta's Ad Library and Ads Manager, so there's nothing new to learn. They're in early access now: leave your email and you'll be among the first in."],
  ["Do I need to know design?", "Nope. Type it the way you'd text a friend: “Diwali sale, make it fun” or “make the product bigger”."],
  ["Will my product look like the real thing?", "Yes. Templates use your actual product photo, and AI photos keep its shape, label and logo. Give AI images a quick look before you post."],
  ["Which sizes and languages?", "Square 1:1, portrait 4:5 and story 9:16. Words in English, Hinglish or हिंदी."],
  ["Do you post anything to my accounts?", "Never. You download your ads and upload them to Meta yourself. burrow Ads Manager suggests what to kill, fix or scale; you decide and make the change."],
  ["How do credits work?", "One credit balance works across the whole suite: an AI image is 2 credits, an Ad Library download 1, a brand analysis 3, an ad account check 5. Templates, resizing, small edits and the free tools don't use credits."],
];

const GALLERY_A = ["sticky-note", "whatsapp-chat", "missing-poster", "receipt", "notes-app", "stat-hero", "overstock-news", "tweet-review", "battery", "wanted-poster", "advertorial"];
const GALLERY_B = ["ig-comments", "apology-letter", "billboard", "venn", "lock-screen", "red-flags", "guarantee", "hype-vs-real", "shipping-label", "ingredient-callout", "meme-caption"];
const row = (ids: string[]) => [...ids, ...ids].map((id, i) => `<figure${i >= ids.length ? ' aria-hidden="true"' : ""}>${img(id, i >= ids.length ? "" : "Example ad made with burrow")}</figure>`).join("");

export const markup = `
<div class="bw" id="top">
${INTRO}
<header class="nav" id="nav">
  <div class="nav-in">
    ${LOGO}
    <nav class="links" aria-label="Main">
      <a href="#suite">The suite</a>
      <a href="#spy">Spy</a>
      <a href="#how">Make</a>
      <a href="#test">Test</a>
      <a href="#pricing">Pricing</a>
      <a href="/tools">Free tools</a>
      <a href="/signin" class="login">Log in</a>
      <a class="btn sm" href="/make">Start free</a>
    </nav>
  </div>
</header>

<main>
<!-- HERO: a phone feed where thumbs scroll past AI ads and stop on burrow ads -->
<section class="hero" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="pill r"><span>new</span> burrow Ad Library + Ads Manager, early access 🐇</p>
      <h1>
        <span class="hl on" data-l="en"><span class="ln"><span class="w">Spy.</span> <span class="w scrib">Make.<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16 C60 6 120 22 180 12 S270 8 296 14"/></svg></span></span><span class="ln"><span class="w">Test.</span> <span class="w">Repeat.</span></span><span class="ln"><span class="w">Be</span> <span class="w">the</span> <span class="w mark">hare.</span></span></span>
        <span class="hl" data-l="hl"><span class="ln"><span class="w">Spy</span> <span class="w">karo.</span> <span class="w scrib">Banao.<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16 C60 6 120 22 180 12 S270 8 296 14"/></svg></span></span><span class="ln"><span class="w">Test</span> <span class="w">karo.</span> <span class="w">Repeat.</span></span><span class="ln"><span class="w">Khargosh</span> <span class="w mark">bano.</span></span></span>
        <span class="hl hi" data-l="hi"><span class="ln"><span class="w">देखो।</span> <span class="w scrib">बनाओ।<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16 C60 6 120 22 180 12 S270 8 296 14"/></svg></span></span><span class="ln"><span class="w">परखो।</span> <span class="w">दोहराओ।</span></span><span class="ln"><span class="w">ख़रगोश</span> <span class="w mark">बनो।</span></span></span>
      </h1>
      <p class="sub r">burrow is the <u>marketing suite</u> for Indian D2C. <b>Spy</b> on every ad your competitors run, <b>make</b> scroll-stopping ads and product photos in seconds, and <b>test</b> which ones to kill, fix or scale. One burrow, three tunnels.</p>
      <form class="start r" id="start" autocomplete="off">
        <label class="sr" for="site">Your website or product link</label>
        <input id="site" name="site" type="text" inputmode="url" placeholder="yourbrand.com" required>
        <button class="btn" type="submit">Make my ads <span aria-hidden="true">→</span></button>
      </form>
      <div class="toggle r" role="group" aria-label="Headline language">
        <button type="button" aria-pressed="true" data-l="en">English</button>
        <button type="button" aria-pressed="false" data-l="hl">Hinglish</button>
        <button type="button" aria-pressed="false" data-l="hi">हिंदी</button>
      </div>
    </div>
    <div class="hero-visual r" aria-label="A phone feed: thumbs scroll past typical AI ads and stop on ads made with burrow">
      <div class="phone">
        <div class="ph-top"><b>Instagram</b><span>♡ ➤</span></div>
        <div class="feed"><div class="feed-in">${FEED.map(post).join("")}</div></div>
        <span class="touch" aria-hidden="true"></span>
      </div>
      <span class="orbit o1" aria-hidden="true"><i>🔍</i><b>Spy</b> running 47 days</span>
      <span class="orbit o2" aria-hidden="true"><i>✨</i><b>Make</b> 3 new ads</span>
      <span class="orbit o3" aria-hidden="true"><i>📊</i><b>Test</b> SCALE ↑</span>
      <p class="hand n1" aria-hidden="true">scroll, scroll, scroll…</p>
      <p class="hand n2" aria-hidden="true">…wait, what's this? 👀</p>
    </div>
  </div>
  <div class="tickers" aria-hidden="true">
    <div class="tk tk1"><div class="tk-in">${Array(2).fill("<span>Spy on competitors, legally</span><span>Ideas to ads in seconds</span><span>Kill · Fix · Scale</span><span>Built for Indian D2C</span><span>Hinglish bhi, हिंदी bhi</span><span>Diwali to EOSS, sorted</span><span>No designer on payroll</span>").join("")}</div></div>
    <div class="tk tk2"><div class="tk-in">${Array(2).fill("<span>Ad Library · Make · Ads Manager</span><span>TOFU · MOFU · BOFU</span><span>1:1 · 4:5 · 9:16</span><span>Your real product, never redrawn</span><span>No AI slop</span><span>Made in Mumbai</span>").join("")}</div></div>
  </div>
</section>


<!-- RACE: slow and steady? not in 2027. The hare zooms past as you scroll -->
<section class="sec race" id="race" data-bg="#EAF8EE" data-fg="#17110D">
  <div class="wrap">
    <div class="head r"><p class="eyebrow">moral of the story</p><h2>“Slow and steady <em>wins the race.”</em></h2><p class="lede">Say that to a marketer in 2027. Competitors launch new ads every day, creatives tire in a week and the algorithm rewards whoever tests fastest.</p></div>
    <div class="rtrack r" id="track" aria-hidden="true">
      <div class="lane l-t"><span class="lane-tag">the old way: screenshots, 3 designers, weekly reports</span><div class="runner tort">${TORTOISE}</div></div>
      <div class="lane l-h"><span class="lane-tag">burrow: spy, make, test before lunch</span><div class="runner hare">${HOPPER}<i class="dust"></i></div></div>
      <div class="finish"><span>🏁</span></div>
    </div>
    <p class="race-out r" id="race-out">In 2027, <span class="mark-x">be the hare.</span></p>
  </div>
</section>

<!-- SUITE: one burrow, three tunnels, one loop -->
<section class="sec suite" id="suite" data-bg="#17110D" data-fg="#FFFFFF">
  <div class="wrap">
    <div class="head r"><p class="eyebrow">one burrow, three tunnels</p><h2>Everything a marketer needs. <em>Nothing they don't.</em></h2><p class="lede">Find what's winning, make your version, keep what works. Each tool hands off to the next, so the loop never stops.</p></div>
    <div class="suite-grid">
      <div class="loop r" aria-hidden="true">
        <svg viewBox="0 0 360 360" class="loop-ring"><circle cx="180" cy="180" r="140"/><circle class="loop-dash" cx="180" cy="180" r="140"/></svg>
        <span class="node n-spy"><i>🔍</i>Spy</span>
        <span class="node n-make"><i>✨</i>Make</span>
        <span class="node n-test"><i>📊</i>Test</span>
        <div class="loop-bun">${HOPPER}</div>
        <p class="loop-mid"><span>Spy. Make.<br>Test. <em>Repeat.</em></span></p>
      </div>
      <div class="tunnels">
        <a class="tun r" href="#spy" style="--c:#FFC21A"><span class="tun-tag">Chrome extension · early access</span><h3><i>🔍</i>Spy <small>burrow Ad Library</small></h3><p>Spy on your competitors. Legally. See every ad they run, and which ones have been running for weeks.</p><span class="tun-go">See how →</span></a>
        <a class="tun r" href="#how" style="--c:#D7FF3A"><span class="tun-tag live">Live now</span><h3><i>✨</i>Make <small>ads + product photos</small></h3><p>Ideas to ads. In seconds. Meta ads, studio product photos, 100+ formats and ready-made scenes from one product link.</p><span class="tun-go">See how →</span></a>
        <a class="tun r" href="#test" style="--c:#FF8CC6"><span class="tun-tag">Chrome extension · early access</span><h3><i>📊</i>Test <small>burrow Ads Manager</small></h3><p>Know what to kill, fix or scale. A score for every live ad, against the targets you set.</p><span class="tun-go">See how →</span></a>
        <a class="tun r" href="/tools" style="--c:#5CC8FF"><span class="tun-tag live">Free forever</span><h3><i>🧰</i>Free tools <small>${TOOLS.length} and counting</small></h3><p>Hooks, audiences, avatars, ROAS and a first-month ads plan. No sign-up needed to try.</p><span class="tun-go">Open tools →</span></a>
      </div>
    </div>
  </div>
</section>

<!-- SPY: burrow Ad Library, a competitor's ads with day counters and winner badges -->
<section class="sec spy" id="spy" data-bg="#FFF3CC" data-fg="#17110D">
  <div class="wrap two">
    <div class="r">
      <p class="eyebrow">tunnel 1 · spy</p>
      <h2>Spy on your competitors. <em>Legally.</em></h2>
      <p class="lede">Nobody runs a losing ad for 40 days. burrow Ad Library sits on top of Meta's public Ad Library and shows you what's actually working in your category.</p>
      <ul class="ticks">
        <li>Every ad any brand runs, sorted by <b>how long it's been live</b></li>
        <li>Top offers, hooks and formats pulled out for you</li>
        <li>Save to boards, download, compare brands side by side</li>
        <li><b>“Make my version”</b> sends the idea straight to Make</li>
      </ul>
      ${EARLY("ad-library", "Get early access")}
    </div>
    <div class="browser r" id="spy-ui" aria-label="burrow Ad Library showing a competitor's ads, how many days each has run, and winner badges">
      <div class="br-top"><i></i><i></i><i></i><span>facebook.com/ads/library · <b>fizzi</b></span><em class="br-ext">burrow</em></div>
      <div class="br-bar"><span>Sort: <b>Longest running</b></span><span>Format: <b>All</b></span><span class="br-count"><b>6</b> active ads</span></div>
      <div class="sa-grid">${SPY_ADS.map(spyCard).join("")}</div>
      <span class="scan" aria-hidden="true"></span>
      <div class="mmv"><span>✨ Make my version</span></div>
    </div>
  </div>
</section>

<!-- PROBLEM: spot the AI ad -->
<section class="sec" id="problem" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap prob">
    <div class="prob-copy r">
      <p class="eyebrow">tunnel 2 · make</p>
      <h2>Spot the AI ad.</h2>
      <p class="trick">Trick question. It's all of them.</p>
      <ul class="tells"><li><s>Same pastel gradient</s></li><li><s>Same floating bottle</s></li><li><s>Same “elevate your routine ✨”</s></li></ul>
      <p class="lede">Your buyers have seen this ad a thousand times, and their thumbs skip it on sight. burrow makes ads that look like things people actually stop for: a WhatsApp chat, a receipt, a note from a friend.</p>
    </div>
    <div class="spot-stage r" id="spot">
      <div class="spot">
      ${Array.from({ length: 9 }, (_, i) => i === 4
        ? `<div class="tile hero-tile"><div class="flip"><div class="face front">${gad(i)}</div><div class="face back">${img("notes-app", "An ad made with burrow")}</div></div><span class="spot-tag">made with burrow</span></div>`
        : `<div class="tile" style="--i:${i}">${gad(i)}</div>`).join("")}
      </div>
      <svg class="spot-circle" viewBox="0 0 200 240" preserveAspectRatio="none" aria-hidden="true"><path d="M108 8 C40 4 6 50 8 122 C10 196 58 234 112 230 C170 226 196 178 192 112 C188 48 150 10 92 14"/></svg>
      <p class="spot-note" aria-hidden="true">this one stops the thumb 👆</p>
    </div>
  </div>
</section>

<!-- HOW: link in, ads out. Pinned on desktop; the background changes with each step -->
<section class="how" id="how" data-bg="#EAF6FF" data-fg="#17110D">
  <div class="how-pin"><div class="wrap">
    <div class="head r"><p class="eyebrow">make: how it works</p><h2>Ideas to ads. <em>In seconds.</em></h2><p class="lede">Paste a product link or a photo. Get Meta ads, studio product photos and ready-made scenes. No designer, no brief, no “bas ek chhota sa change” at 11pm.</p></div>
    <div class="machine r" id="machine">
      <div class="m-step">
        <div class="m-url"><span>🔗</span><b id="m-type"></b><i class="caret"></i></div>
        <p><b>01</b> Paste your product link</p>
      </div>
      <div class="m-arrow" aria-hidden="true"><svg viewBox="0 0 120 30"><path d="M2 15 H108 M96 5 L110 15 L96 25"/></svg></div>
      <div class="m-step">
        <div class="m-box"><img src="/burrow-mark.svg" alt="" width="46" height="46"><span class="m-chips"><i>📸 Photo</i><i>📐 Template</i><i>✨ AI ad</i></span><span class="m-bar"><i></i></span></div>
        <p><b>02</b> Pick photos, formats or AI ads</p>
      </div>
      <div class="m-arrow" aria-hidden="true"><svg viewBox="0 0 120 30"><path d="M2 15 H108 M96 5 L110 15 L96 25"/></svg></div>
      <div class="m-step">
        <div class="m-out">${img("stat-hero", "", ' class="o1"')}${img("battery", "", ' class="o2"')}${img("three-reasons", "", ' class="o3"')}</div>
        <p><b>03</b> Download every size</p>
      </div>
    </div>
    <div class="how-dots" aria-hidden="true"><i></i><i></i><i></i></div>
  </div></div>
</section>

<!-- FUNNEL: sticky stack of stages -->
<section class="sec" id="funnel" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap">
    <div class="head r"><p class="eyebrow">one product, whole funnel</p><h2>One soda. <em>Three moods.</em></h2><p class="lede">A stranger, someone with three tabs open, and someone with you in their cart need three different ads. burrow makes all three.</p></div>
    <div class="stack">
      <article class="sc" style="--i:0;--c:#FFC2E2;--heat:20%"><div class="sc-copy"><div class="sc-top"><span class="sc-big">TOFU</span><span class="sc-who">🥶 never heard of you</span></div><h3>Make strangers stop.</h3><p>For people who've never heard of you. An ad that feels like a post from a friend, not a brand.</p><div class="sc-hooks"><b>hooks burrow writes</b><span>“Is there a soda that…”</span><span>“POV: it’s 4pm again”</span></div><div class="sc-meter"><span>buying intent</span><i><b></b></i></div></div><div class="sc-ads">${img("search-autocomplete", "TOFU ad")}${img("meme-caption", "TOFU ad")}</div></article>
      <article class="sc" style="--i:1;--c:#FFE07A;--heat:58%"><div class="sc-copy"><div class="sc-top"><span class="sc-big">MOFU</span><span class="sc-who">🤔 comparing options</span></div><h3>Make them believe.</h3><p>For people comparing you with three other tabs. Proof, side-by-sides and real reviews.</p><div class="sc-hooks"><b>hooks burrow writes</b><span>“Us vs. the usual”</span><span>“3 reasons people switch”</span></div><div class="sc-meter"><span>buying intent</span><i><b></b></i></div></div><div class="sc-ads">${img("us-vs-them", "MOFU ad")}${img("hype-vs-real", "MOFU ad")}</div></article>
      <article class="sc" style="--i:2;--c:#E6FF8A;--heat:92%"><div class="sc-copy"><div class="sc-top"><span class="sc-big">BOFU</span><span class="sc-who">🔥 one tap away</span></div><h3>Make them buy.</h3><p>For people with you in their cart. COD, free delivery and a reason to order today.</p><div class="sc-hooks"><b>hooks burrow writes</b><span>“Your cart misses you”</span><span>“Free delivery ends tonight”</span></div><div class="sc-meter"><span>buying intent</span><i><b></b></i></div></div><div class="sc-ads">${img("order-summary", "BOFU ad")}${img("final-call", "BOFU ad")}</div></article>
    </div>
  </div>
</section>

<!-- GALLERY: hot off the stove -->
<section class="sec gallery" id="work" data-bg="#17110D" data-fg="#FFFFFF">
  <div class="wrap kitchen-row">
    <div class="head r"><p class="eyebrow">fresh out of the burrow</p><h2>Hot ads, <em>served daily.</em></h2><p class="lede">Every one made from a single product link, for brands that don't exist (yet). Hover to pause.</p></div>
    <div class="kitchen r" aria-hidden="true">
      <div class="pops">${img("battery", "", ' class="popad p1"')}${img("wanted-poster", "", ' class="popad p2"')}${img("tweet-review", "", ' class="popad p3"')}</div>
      <svg class="pot" viewBox="0 0 220 120"><path class="steam s1" d="M70 10 q-10 -14 0 -28 q10 -14 0 -28"/><path class="steam s2" d="M110 6 q-10 -14 0 -28 q10 -14 0 -28"/><path class="steam s3" d="M150 10 q-10 -14 0 -28 q10 -14 0 -28"/><rect x="18" y="34" width="184" height="16" rx="8"/><path d="M28 48h164l-10 60a12 12 0 0 1-12 10H50a12 12 0 0 1-12-10z"/><rect x="4" y="52" width="26" height="10" rx="5"/><rect x="190" y="52" width="26" height="10" rx="5"/><text x="110" y="92" text-anchor="middle">burrow</text></svg>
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

<!-- DESIGNERS: a dark blueprint, a layers panel and the ad pulled apart in 3D -->
<section class="sec" id="designers" data-bg="#1C1613" data-fg="#FFFFFF">
  <div class="wrap two">
    <div class="r">
      <p class="eyebrow">for designers</p>
      <h2>We do the boring 90%. <em>You do the genius 10%.</em></h2>
      <p class="lede">Every burrow ad is built from real layers. Your product photo is never redrawn and every word stays editable, so you start at 90% done, not at a blank canvas.</p>
      <div class="layers-panel" aria-hidden="true">
        <p class="lp-h"><span>Layers</span><span>cherry-pop · 4:5</span></p>
        <ul>
          <li style="--n:0"><i>▭</i>Button<span>👁</span></li>
          <li style="--n:1"><i>T</i>Headline<span>👁</span></li>
          <li style="--n:2"><i>▣</i>Your product<span>👁</span></li>
          <li style="--n:3"><i>■</i>Background<span>👁</span></li>
        </ul>
        <div class="lp-sizes"><span>1:1</span><span class="on">4:5</span><span>9:16</span><em>one design, every size</em></div>
      </div>
    </div>
    <div class="explode r" id="explode" aria-label="An ad pulled apart into its layers: background, product, headline and button">
      <div class="scene">
        <div class="lay l1"></div>
        <div class="lay l2"><img src="/images/sneaker.jpg" alt="" loading="lazy"></div>
        <div class="lay l3"><b>Walk more.<br>Ache less.</b></div>
        <div class="lay l4"><i>Shop now →</i></div>
      </div>
      <ul class="lay-tags"><li style="--t:12%">Button</li><li style="--t:34%">Headline</li><li style="--t:56%">Your product</li><li style="--t:78%">Background</li></ul>
    </div>
  </div>
</section>


<!-- TEST: burrow Ads Manager, scores and kill / fix / scale verdicts that follow your target -->
<section class="sec test" id="test" data-bg="#F1ECFF" data-fg="#17110D">
  <div class="wrap two swap">
    <div class="am r" id="test-ui" aria-label="burrow Ads Manager scoring four ads and marking them kill, fix or scale against a ROAS target">
      <div class="am-top"><b>Ads Manager</b><span class="am-ext">burrow</span><span class="am-target">Your target: ROAS <b id="am-t">2.5</b>×</span></div>
      <div class="am-head"><span>Ad</span><span>Spend</span><span>ROAS</span><span>Score</span><span>Verdict</span></div>
      ${TEST_ROWS.map(testRow).join("")}
      <p class="am-tip" id="am-tip">💡 Receipt ad: the hook is tired. Try a new first line before you kill it.</p>
    </div>
    <div class="r">
      <p class="eyebrow">tunnel 3 · test</p>
      <h2>Know what to kill, fix <em>or scale.</em></h2>
      <p class="lede">burrow Ads Manager works right inside Meta Ads Manager. Set your own target and every ad gets a score and a plain-English verdict. Change the target, watch the verdicts change.</p>
      <ul class="ticks">
        <li>A score for every live ad, against <b>your</b> ROAS, CPA or CTR target</li>
        <li><b>Kill</b> the wasters, <b>fix</b> the almost-there, <b>scale</b> the winners</li>
        <li>Fixes in plain words: “the hook is tired”, “wrong audience”</li>
        <li><b>“Fix it”</b> opens Make with the winning angle, and the loop starts again</li>
      </ul>
      ${EARLY("ads-manager", "Get early access")}
    </div>
  </div>
</section>

<!-- FREE TOOLS -->
<section class="sec tools-strip" id="tools" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap">
    <div class="head r"><p class="eyebrow">free, forever</p><h2>Free tools that <em>actually help.</em></h2><p class="lede">Research, numbers and plans, made for Indian D2C. Try them without signing up.</p></div>
    <div class="tgrid">${TOOLS.map((t, i) => `<a class="tcard r" href="/tools/${t.slug}" style="--c:${t.color};--i:${i}"><span class="tc-dot"></span><b>${esc(t.name)}</b><span>${esc(t.blurb)}</span>${t.ai ? '<em>AI</em>' : ""}</a>`).join("")}</div>
  </div>
</section>

<!-- PRICING -->
<section class="sec" id="pricing" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap">
    <div class="head r"><p class="eyebrow">pricing</p><h2>Pricing jo ad budget <em>na khaaye.</em></h2><p class="lede">One plan, the whole suite. Credits work across Spy, Make and Test.</p></div>
    <div class="launch r"><span class="launch-tag">launch pass</span><b>₹119 for 7 days</b><span>Ad Library + Ads Manager for a week, and 5 creatives with unlimited changes.</span><a class="btn sm" href="/make">Grab it →</a></div>
    <div class="plans four">
      <article class="plan r" style="--t:#DDF2FF"><div class="plan-top"><h3>Free</h3><span class="per">just try it</span></div><div class="plan-body"><p class="price">₹0</p><p class="unit">forever, no card needed</p><ul class="feat"><li>6 credits (about 3 AI images)</li><li>1 brand analysis, 1 account check</li><li>Every template and free tool</li></ul><a class="btn ghost" href="/make">Start free</a></div></article>
      <article class="plan r" style="--t:#E6FF8A"><div class="plan-top"><h3>Starter</h3><span class="per">solo brands</span></div><div class="plan-body"><p class="price">₹<span data-count="799">799</span><small>/month</small></p><p class="unit">80 credits</p><ul class="feat"><li>The whole suite: Spy, Make, Test</li><li>1 brand</li><li>English, Hinglish and हिंदी</li></ul><a class="btn ghost" href="/make">Go Starter</a></div></article>
      <article class="plan pop r" style="--t:#FFC21A"><div class="plan-top"><h3>Pro</h3><span class="tag">most popular</span></div><div class="plan-body"><p class="price">₹<span data-count="1799">1,799</span><small>/month</small></p><p class="unit">200 credits</p><ul class="feat"><li>Everything in Starter</li><li>3 brands</li><li>Competitor boards and alerts</li></ul><a class="btn" href="/make">Go Pro</a></div></article>
      <article class="plan r" style="--t:#FFD6EA"><div class="plan-top"><h3>Agency</h3><span class="per">for teams</span></div><div class="plan-body"><p class="price">₹<span data-count="4499">4,499</span><small>/month</small></p><p class="unit">550 credits</p><ul class="feat"><li>Everything in Pro</li><li>10 brands</li><li>Layered export for designers</li></ul><a class="btn ghost" href="/make">Go Agency</a></div></article>
    </div>
    <div class="credits r"><b>One credit balance, the whole suite:</b><span>AI image <i>2</i></span><span>Ad Library download <i>1</i></span><span>Brand analysis <i>3</i></span><span>Account check <i>5</i></span><span>Templates, resizes, small edits <i>free</i></span></div>
    <p class="plans-note r">Start free. Upgrade, downgrade or cancel whenever you like. Spy and Test are in early access; paid plans include them as they open.</p>
  </div>
</section>

${reviewsHtml()}

<!-- FAQ -->
<section class="sec" id="faq" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap faq-wrap">
    <div class="r"><p class="eyebrow">questions</p><h2>Sawaal? <em>Jawaab.</em></h2><p class="lede">Something else? <a href="/contact">Write to us</a>. A real human from Mumbai replies.</p></div>
    <div class="faq">${FAQ.map(([q, a], i) => `<details class="r"${i === 0 ? " open" : ""}><summary><span class="qn">0${i + 1}</span><span class="qt">${esc(q)}</span><span class="plus" aria-hidden="true"></span></summary><p>${esc(a)}</p></details>`).join("")}</div>
  </div>
</section>

<!-- CTA -->
<section class="cta" id="cta" data-bg="#17110D" data-fg="#FFFFFF">
  <div class="cta-rows" aria-hidden="true">
    <div class="track">${row(GALLERY_B.slice(0, 8))}</div>
    <div class="track rev">${row(GALLERY_A.slice(0, 8))}</div>
  </div>
  <div class="wrap cta-in r">
    <p class="cta-loop" aria-hidden="true"><span>Spy.</span><span>Make.</span><span>Test.</span><span>Repeat.</span></p>
    <h2>That's how <em>hares win.</em></h2>
    <p>Made for marketers, by a marketer. Start free: your first AI images are on us.</p>
    <a class="btn big" href="/make">Start free →</a>
  </div>
</section>
</main>

<footer class="ft">
  <div class="wrap">
    <div class="ft-cols">
      <div class="ft-brand">${LOGO}<p>The marketing suite for Indian D2C: spy on competitors, make scroll-stopping ads and product photos, test what to kill, fix or scale. Made in Mumbai.</p></div>
      <nav aria-label="The suite"><b>The suite</b><a href="#spy">Spy · Ad Library</a><a href="/make">Make · ads &amp; photos</a><a href="#test">Test · Ads Manager</a><a href="/templates">Templates</a><a href="#pricing">Pricing</a></nav>
      <nav aria-label="Learn"><b>Learn</b><a href="#race">Why burrow</a><a href="#how">How Make works</a><a href="#funnel">Funnel stages</a><a href="#designers">For designers</a><a href="#faq">FAQ</a></nav>
      <nav aria-label="Free tools"><b>Free tools</b>${TOOLS.map((t) => `<a href="/tools/${t.slug}">${t.name}</a>`).join("")}<a href="/tools"><b class="ft-all">All free tools →</b></a></nav>
      <nav aria-label="Company"><b>Company</b><a href="/contact">Contact us</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of use</a><a href="/refund">Cancellation &amp; refunds</a><a href="/data-deletion">Data deletion</a></nav>
    </div>
    <div class="word" id="word" aria-hidden="true">${"burrow".split("").map((c, i) => `<b style="--i:${i}">${c}</b>`).join("")}<b class="dot" style="--i:6">.</b></div>
    <div class="ground" aria-hidden="true"><div class="hopper"><div class="hop">${HOPPER}</div></div></div>
    <div class="ft-bottom"><span>© 2026 burrow Private Limited, Mumbai. All rights reserved.</span><span>Brands in the example ads are made up.</span></div>
  </div>
</footer>
</div>`;
