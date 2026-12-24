// burrow homepage. Copy lives here; behaviour in initHome.ts; styles in app/home.css.
// Every ad image on this page is a real output of burrow's templates (public/images/home/*.jpg),
// made for example brands (fizzi, strd, glowe, scoop'd).
import { reviewsHtml } from "@/lib/content/reviews";
import { TOOLS } from "@/lib/tools/list";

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
const BUNNY = `<svg class="i-bunny" viewBox="0 0 120 150" aria-hidden="true"><g class="ears"><g transform="rotate(-10 42 46)"><ellipse cx="42" cy="46" rx="13" ry="40" fill="#fff"/><ellipse cx="42" cy="50" rx="6" ry="29" fill="#FFB3CF"/></g><g transform="rotate(10 78 46)"><ellipse cx="78" cy="46" rx="13" ry="40" fill="#fff"/><ellipse cx="78" cy="50" rx="6" ry="29" fill="#FFB3CF"/></g></g><ellipse cx="60" cy="112" rx="42" ry="36" fill="#fff"/><g class="eyes"><circle cx="45" cy="106" r="5.5" fill="#17110D"/><circle cx="75" cy="106" r="5.5" fill="#17110D"/><circle cx="47" cy="104" r="1.8" fill="#fff"/><circle cx="77" cy="104" r="1.8" fill="#fff"/></g><path d="M55 116 h10 l-5 6z" fill="#FF7FA8"/><circle cx="36" cy="120" r="6" fill="#FFD0E0"/><circle cx="84" cy="120" r="6" fill="#FFD0E0"/><path d="M28 116 h-14 M28 122 l-13 4 M92 116 h14 M92 122 l13 4" stroke="#bbb" stroke-width="1.6" stroke-linecap="round"/></svg>`;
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
  <p class="i-tag">ads that thumbs can't skip</p>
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

const FAQ: [string, string][] = [
  ["What does burrow actually do?", "Paste a product link. burrow reads your product, colours and vibe, then makes Meta ads and studio product photos for it. Change anything by chatting, then download."],
  ["Do I need to know design?", "Nope. Type it the way you'd text a friend: “Diwali sale, make it fun” or “make the product bigger”."],
  ["Will my product look like the real thing?", "Yes. Templates use your actual product photo, and AI photos keep its shape, label and logo. Give AI images a quick look before you post."],
  ["Which sizes and languages?", "Square 1:1, portrait 4:5 and story 9:16. Words in English, Hinglish or हिंदी."],
  ["Do you post anything to my accounts?", "Never. You download your ads and upload them to Meta yourself."],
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
      <a href="#how">How it works</a>
      <a href="/templates">Templates</a>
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
      <p class="pill r"><span>new</span> Studio product photos are here 📸</p>
      <h1>
        <span class="hl on" data-l="en"><span class="ln"><span class="w">Ads</span> <span class="w">so</span> <span class="w">good,</span></span><span class="ln"><span class="w scrib">thumbs<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16 C60 6 120 22 180 12 S270 8 296 14"/></svg></span> <span class="w">forget</span></span><span class="ln"><span class="w">to</span> <span class="w mark">scroll.</span></span></span>
        <span class="hl" data-l="hl"><span class="ln"><span class="w">Itne</span> <span class="w">ache</span> <span class="w">ads,</span></span><span class="ln"><span class="w scrib">thumb<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16 C60 6 120 22 180 12 S270 8 296 14"/></svg></span> <span class="w">scroll</span></span><span class="ln"><span class="w">karna</span> <span class="w mark">bhool</span> <span class="w">jaaye.</span></span></span>
        <span class="hl hi" data-l="hi"><span class="ln"><span class="w">ऐसे</span> <span class="w">ऐड,</span> <span class="w">कि</span></span><span class="ln"><span class="w scrib">अंगूठा<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16 C60 6 120 22 180 12 S270 8 296 14"/></svg></span> <span class="w">स्क्रॉल</span></span><span class="ln"><span class="w">करना</span> <span class="w mark">भूल</span> <span class="w">जाए।</span></span></span>
      </h1>
      <p class="sub r">Paste your product link. burrow cooks up <b>Meta ads</b> and <b>studio product photos</b> that look like <u>you</u>, not like AI.</p>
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
      <p class="hand n1" aria-hidden="true">scroll, scroll, scroll…</p>
      <p class="hand n2" aria-hidden="true">…wait, what's this? 👀</p>
    </div>
  </div>
  <div class="tickers" aria-hidden="true">
    <div class="tk tk1"><div class="tk-in">${Array(2).fill("<span>TOFU</span><span>MOFU</span><span>BOFU</span><span>Hinglish bhi</span><span>COD-ready</span><span>No AI slop</span><span>Made in India</span>").join("")}</div></div>
    <div class="tk tk2"><div class="tk-in">${Array(2).fill("<span>Your brand</span><span>Your products</span><span>Your vibe</span><span>Your rules</span><span>Not a template</span><span>Every size</span>").join("")}</div></div>
  </div>
</section>

<!-- PROBLEM: spot the AI ad -->
<section class="sec" id="problem" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap prob">
    <div class="prob-copy r">
      <p class="eyebrow">the problem</p>
      <h2>Spot the AI ad.</h2>
      <p class="trick">Trick question. It's all of them.</p>
      <ul class="tells"><li><s>Same pastel gradient</s></li><li><s>Same floating bottle</s></li><li><s>Same “elevate your routine ✨”</s></li></ul>
      <p class="lede">Thumbs have learned to skip all of it. burrow makes ads that look like things people actually stop for: notes, chats, receipts, posters.</p>
    </div>
    <div class="spot-stage r" id="spot">
      <div class="spot">
      ${Array.from({ length: 9 }, (_, i) => i === 4
        ? `<div class="tile hero-tile"><div class="flip"><div class="face front">${gad(i)}</div><div class="face back">${img("notes-app", "An ad made with burrow")}</div></div><span class="spot-tag">made with burrow</span></div>`
        : `<div class="tile" style="--i:${i}">${gad(i)}</div>`).join("")}
      </div>
      <svg class="spot-circle" viewBox="0 0 200 240" preserveAspectRatio="none" aria-hidden="true"><path d="M108 8 C40 4 6 50 8 122 C10 196 58 234 112 230 C170 226 196 178 192 112 C188 48 150 10 92 14"/></svg>
      <p class="spot-note" aria-hidden="true">this one stops thumbs 👆</p>
    </div>
  </div>
</section>

<!-- HOW: link in, ads out. Pinned on desktop; the background changes with each step -->
<section class="how" id="how" data-bg="#EAF6FF" data-fg="#17110D">
  <div class="how-pin"><div class="wrap">
    <div class="head r"><p class="eyebrow">how it works</p><h2>Link in. <em>Ads out.</em></h2><p class="lede">No designer. No brief. No “one small change” at 11pm.</p></div>
    <div class="machine r" id="machine">
      <div class="m-step">
        <div class="m-url"><span>🔗</span><b id="m-type"></b><i class="caret"></i></div>
        <p><b>01</b> Paste a link</p>
      </div>
      <div class="m-arrow" aria-hidden="true"><svg viewBox="0 0 120 30"><path d="M2 15 H108 M96 5 L110 15 L96 25"/></svg></div>
      <div class="m-step">
        <div class="m-box"><img src="/burrow-mark.svg" alt="" width="46" height="46"><span class="m-chips"><i>📸 Photo</i><i>📐 Template</i><i>✨ AI ad</i></span><span class="m-bar"><i></i></span></div>
        <p><b>02</b> Pick what you need</p>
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
    <div class="head r"><p class="eyebrow">one product, whole funnel</p><h2>One soda. <em>Three moods.</em></h2><p class="lede">Strangers, maybe-buyers and almost-buyers need different ads. burrow writes one for each.</p></div>
    <div class="stack">
      <article class="sc" style="--i:0;--c:#FFC2E2;--heat:20%"><div class="sc-copy"><div class="sc-top"><span class="sc-big">TOFU</span><span class="sc-who">🥶 never heard of you</span></div><h3>Make strangers stop.</h3><p>A scroll-stopper that feels like content, not an ad.</p><div class="sc-hooks"><b>hooks burrow writes</b><span>“Is there a soda that…”</span><span>“POV: it’s 4pm again”</span></div><div class="sc-meter"><span>buying intent</span><i><b></b></i></div></div><div class="sc-ads">${img("search-autocomplete", "TOFU ad")}${img("meme-caption", "TOFU ad")}</div></article>
      <article class="sc" style="--i:1;--c:#FFE07A;--heat:58%"><div class="sc-copy"><div class="sc-top"><span class="sc-big">MOFU</span><span class="sc-who">🤔 comparing options</span></div><h3>Make them believe.</h3><p>Proof, side-by-sides and reasons to trust you over the usual stuff.</p><div class="sc-hooks"><b>hooks burrow writes</b><span>“Us vs. the usual”</span><span>“3 reasons people switch”</span></div><div class="sc-meter"><span>buying intent</span><i><b></b></i></div></div><div class="sc-ads">${img("us-vs-them", "MOFU ad")}${img("hype-vs-real", "MOFU ad")}</div></article>
      <article class="sc" style="--i:2;--c:#E6FF8A;--heat:92%"><div class="sc-copy"><div class="sc-top"><span class="sc-big">BOFU</span><span class="sc-who">🔥 one tap away</span></div><h3>Make them buy.</h3><p>Offers, urgency and a friendly nudge to finish the order.</p><div class="sc-hooks"><b>hooks burrow writes</b><span>“Your cart misses you”</span><span>“Free delivery ends tonight”</span></div><div class="sc-meter"><span>buying intent</span><i><b></b></i></div></div><div class="sc-ads">${img("order-summary", "BOFU ad")}${img("final-call", "BOFU ad")}</div></article>
    </div>
  </div>
</section>

<!-- GALLERY: hot off the stove -->
<section class="sec gallery" id="work" data-bg="#17110D" data-fg="#FFFFFF">
  <div class="wrap kitchen-row">
    <div class="head r"><p class="eyebrow">fresh out of the burrow</p><h2>Hot ads, <em>served daily.</em></h2><p class="lede">Real ads from real templates, each made from one product link. Hover to pause.</p></div>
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
      <p class="lede">Every burrow ad is built from real, separate pieces. Your product photo is never redrawn and every word stays editable, so you polish instead of starting from zero.</p>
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

<!-- PRICING -->
<section class="sec" id="pricing" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap">
    <div class="head r"><p class="eyebrow">pricing</p><h2>Pricing jo ad budget <em>na khaaye.</em></h2></div>
    <div class="plans">
      <article class="plan r" style="--t:#DDF2FF"><div class="plan-top"><h3>Free</h3><span class="per">just try it</span></div><div class="plan-body"><p class="price">₹0</p><p class="unit">forever, no card needed</p><ul class="feat"><li>10 ads every month</li><li>1 brand</li><li>Every template, every size</li></ul><a class="btn ghost" href="/make">Start free</a></div></article>
      <article class="plan pop r" style="--t:#FFC21A"><div class="plan-top"><h3>Creator</h3><span class="tag">most popular</span></div><div class="plan-body"><p class="price">₹<span data-count="499">499</span><small>/month</small></p><p class="unit">about ₹5 an ad. Less than a cutting chai ☕</p><ul class="feat"><li>100 ads every month</li><li>1 brand</li><li>AI ads and studio product photos</li><li>English, Hinglish and हिंदी</li></ul><a class="btn" href="/make">Go Creator</a></div></article>
      <article class="plan r" style="--t:#FFD6EA"><div class="plan-top"><h3>Studio</h3><span class="per">for agencies</span></div><div class="plan-body"><p class="price">₹<span data-count="1499">1,499</span><small>/month</small></p><p class="unit">about ₹3.75 an ad</p><ul class="feat"><li>400 ads every month</li><li>3 brands</li><li>Layered export for designers</li><li>Everything in Creator</li></ul><a class="btn ghost" href="/make">Go Studio</a></div></article>
    </div>
    <p class="plans-note r">Start free. Upgrade, downgrade or cancel whenever you like.</p>
  </div>
</section>

${reviewsHtml()}

<!-- FAQ -->
<section class="sec" id="faq" data-bg="#FFFFFF" data-fg="#17110D">
  <div class="wrap faq-wrap">
    <div class="r"><p class="eyebrow">questions</p><h2>Sawaal? <em>Jawaab.</em></h2><p class="lede">Something else? <a href="/contact">Write to us</a>. A real human replies.</p></div>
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
    <h2>Chalo, kuch ads <em>banate hain.</em></h2>
    <p>Paste a link. Your first ads are ready in about a minute.</p>
    <a class="btn big" href="/make">Make my first ad →</a>
  </div>
</section>
</main>

<footer class="ft">
  <div class="wrap">
    <div class="ft-cols">
      <div class="ft-brand">${LOGO}<p>Scroll-stopping Meta ads and product photos for Indian D2C brands. Made in India.</p></div>
      <nav aria-label="Product"><b>Product</b><a href="/make">Make an ad</a><a href="/make">Product photos</a><a href="/templates">Templates</a><a href="#pricing">Pricing</a></nav>
      <nav aria-label="Learn"><b>Learn</b><a href="#how">How it works</a><a href="#funnel">Funnel stages</a><a href="#designers">For designers</a><a href="#faq">FAQ</a></nav>
      <nav aria-label="Free tools"><b>Free tools</b>${TOOLS.map((t) => `<a href="/tools/${t.slug}">${t.name}</a>`).join("")}<a href="/tools"><b class="ft-all">All free tools →</b></a></nav>
      <nav aria-label="Company"><b>Company</b><a href="/contact">Contact us</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of use</a><a href="/refund">Cancellation &amp; refunds</a></nav>
    </div>
    <div class="word" id="word" aria-hidden="true">${"burrow".split("").map((c, i) => `<b style="--i:${i}">${c}</b>`).join("")}<b class="dot" style="--i:6">.</b></div>
    <div class="ground" aria-hidden="true"><div class="hopper"><div class="hop">${HOPPER}</div></div></div>
    <div class="ft-bottom"><span>© 2026 burrow Private Limited, Mumbai. All rights reserved.</span><span>Brands in the example ads are made up.</span></div>
  </div>
</footer>
</div>`;
