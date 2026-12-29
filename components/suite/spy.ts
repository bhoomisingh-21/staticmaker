// /suite/spy: how Burrow's Ad Library side works, with things to drag and tap.
import { img, MARK, nav, hero, step, outro, footer, early } from "./shell";

// fizzi's ads in Meta's Ad Library: image, started, days live, group, hook, offer, where it sends people
type Ad = [string, string, number, "win" | "test" | "quiet", string, string, string];
export const SPY_ADS: Ad[] = [
  ["battery", "10 Nov", 48, "win", "“Your energy at 4pm: 8% → 92%”", "25% off till Sunday", "fizzi.in/cherry-pop"],
  ["wanted-poster", "3 Dec", 25, "quiet", "“WANTED: one soda that tastes like cherries”", "25% off", "fizzi.in/cherry-pop"],
  ["billboard", "27 Nov", 31, "win", "“Soda that's actually good for you”", "No offer, brand line", "fizzi.in"],
  ["ig-comments", "19 Dec", 9, "test", "“Bought one 6-pack, now it's 3 a month”", "Free delivery", "Blinkit"],
  ["three-reasons", "12 Nov", 46, "win", "“3 reasons people switch”", "Buy 2 get 1", "fizzi.in/cherry-pop"],
  ["red-flags", "22 Dec", 6, "test", "“5 red flags your 4pm drink is the problem”", "None", "fizzi.in/quiz"],
  ["us-vs-them", "6 Dec", 22, "quiet", "“Not all sodas are made equal”", "₹99 a can", "Amazon"],
  ["bundle-tiers", "15 Nov", 43, "win", "“Pick your pack”", "24-pack ₹1,899", "fizzi.in/packs"],
];
const GROUP = { win: "🔥 Winner", test: "🌱 Fresh test", quiet: "😴 Quiet" };

const libCard = ([id, d, days, g, hook, offer, to]: Ad, i: number) => `<article class="xl-card" style="--i:${i}" data-g="${g}">
  <div class="xl-base">
    <p class="xl-st"><i></i>Active</p>
    <p class="xl-d">Started running on ${d} 2026</p>
    <div class="xl-pg"><span>f</span><b>fizzi</b><em>Sponsored</em></div>
    <div class="xl-img">${img(id)}</div>
  </div>
  <div class="xl-ray" aria-hidden="true">
    <span class="xl-tag ${g}">${GROUP[g]}</span>
    <p class="xl-days"><b>${days}</b> days live</p>
    <p class="xl-k">Hook</p><p class="xl-v">${hook}</p>
    <p class="xl-k">Offer</p><p class="xl-v">${offer}</p>
    <p class="xl-k">Sends people to</p><p class="xl-v">${to}</p>
  </div>
</article>`;

// brand search: Burrow groups the first ads by the website they send people to
const SITES: [string, string, number, string][] = [
  ["fizzi.in", "fizzi's own store", 38, "Most ads land here"],
  ["Creators & partners", "ads by others that land on fizzi.in", 6, "Counted as fizzi's"],
  ["fizzysoda.co", "a different brand, similar name", 4, "Not fizzi"],
];
// product search: brands selling the thing, with how many ads each runs
const SELLERS: [string, number, number][] = [["fizzi", 52, 9], ["Bubbl", 31, 4], ["Hapi Soda", 27, 6], ["Cola Cola Desi", 19, 2], ["Sipsy", 14, 3], ["Kanji Co", 9, 1]];

const sortTile = ([id, , days, g]: Ad, i: number) => `<div class="so-t" data-g="${g}" style="--i:${i}">${img(id)}<span>${days}d</span></div>`;

export const BOARD: Record<string, string> = {
  offers: `<ul class="bd-bars">${[["25% off till Sunday", 14], ["Buy 2 get 1", 9], ["Free delivery", 7], ["24-pack ₹1,899", 5]].map(([t, n]) => `<li><span>${t}</span><i style="--w:${(+n / 14) * 100}%"></i><b>${n} ads</b></li>`).join("")}</ul>`,
  lang: `<div class="bd-pie" style="--a:62;--b:30;--c2:8"><div class="pie"></div><ul><li><i class="p1"></i>English <b>62%</b></li><li><i class="p2"></i>Hinglish <b>30%</b></li><li><i class="p3"></i>Hindi <b>8%</b></li></ul></div>`,
  where: `<div class="bd-pie" style="--a:55;--b:28;--c2:17"><div class="pie"></div><ul><li><i class="p1"></i>Their own store <b>55%</b></li><li><i class="p2"></i>Blinkit, Zepto, Instamart <b>28%</b></li><li><i class="p3"></i>Amazon <b>17%</b></li></ul></div>`,
  products: `<ul class="bd-bars">${[["Cherry Pop Soda", 21], ["Mango Fizz", 11], ["Variety 24-pack", 8], ["Ginger Zing", 3]].map(([t, n]) => `<li><span>${t}</span><i style="--w:${(+n / 21) * 100}%"></i><b>${n} ads</b></li>`).join("")}</ul>`,
};

export const spyMarkup = `<div class="bw tp" data-page="spy">
${nav("spy")}
<main>
<section class="st-hero" style="--c:#FFF3CC">
  <div class="wrap">
    ${hero("spy", `Their winning ads,<br><em>x&#8209;rayed.</em>`, "Open any brand in Meta's Ad Library. Burrow reads every ad for you: how long it has run, the hook, the offer, and where it sends people.", `<a class="btn" href="#get-spy">Get early access <span aria-hidden="true">→</span></a>`)}
    <div class="xl" id="xl">
      <div class="xl-bar"><i></i><i></i><i></i><span>facebook.com/ads/library/?country=IN&amp;q=<b>fizzi</b></span></div>
      <div class="xl-head"><b>Ad Library</b><span class="xl-q">🔍 fizzi</span><span class="xl-hint" id="xl-hint">👆 Drag the Burrow lens over any ad</span></div>
      <div class="xl-grid" id="xl-grid">${SPY_ADS.map(libCard).join("")}</div>
      <div class="xl-lens" id="xl-lens" role="slider" tabindex="0" aria-label="Burrow lens: drag it over an ad, or use the arrow keys" aria-valuetext="Over the first ad"><span class="xl-lens-r"></span><span class="xl-lens-b">${MARK}</span></div>
    </div>
  </div>
</section>

<section class="st-sec" style="--c:#FFFFFF">
  <div class="wrap st-two">
    ${step(1, `Search a brand, <em>or a product.</em>`, "Type a brand and Burrow checks which ads really belong to it, by the website each ad sends people to. Type a product and you get every brand selling it.")}
    <div class="sr-demo rv" id="sr">
      <div class="sr-tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-m="brand">Brand</button><button type="button" role="tab" aria-selected="false" data-m="product">Product</button></div>
      <div class="sr-box"><span>🔍</span><b id="sr-q">fizzi</b><i class="caret"></i><button type="button" class="btn sm" id="sr-go">Search</button></div>
      <div class="sr-out" id="sr-brand" data-on="1">
        <p class="sr-h">Which <b>fizzi</b> do you mean?</p>
        ${SITES.map(([s, w, n, note], i) => `<button type="button" class="sr-site${i === 2 ? " no" : ""}" data-i="${i}"><span class="sr-fav">${s[0].toUpperCase()}</span><span><b>${s}</b><small>${w}</small></span><em>${n} ads</em><u>${note}</u></button>`).join("")}
        <p class="sr-done" id="sr-done">✓ Picked <b>fizzi.in</b>. Burrow reads 44 ads and remembers your pick.</p>
      </div>
      <div class="sr-out" id="sr-product" data-on="0">
        <p class="sr-h"><b>6 brands</b> run ads for <b>cherry soda</b>. Tick the ones to dig into.</p>
        ${SELLERS.map(([b, n, w], i) => `<label class="sr-sel"><input type="checkbox"${i < 3 ? " checked" : ""}><span class="sr-fav">${b[0]}</span><b>${b}</b><em>${n} ads</em><u>${w} winners</u></label>`).join("")}
        <button type="button" class="btn sm sr-dig" id="sr-dig">Dig into 3 brands →</button>
      </div>
    </div>
  </div>
</section>

<section class="st-sec" style="--c:#FFF8E1">
  <div class="wrap">
    ${step(2, `Winners float up. <em>Noise sinks.</em>`, "An ad a brand keeps paying for week after week is making it money. Burrow sorts every ad into three piles, so you look at the right ones first.")}
    <div class="so rv" id="so">
      <div class="so-pile" id="so-pile">${SPY_ADS.map(sortTile).join("")}</div>
      <div class="so-cols">
        <div class="so-col" data-g="win"><p><b>🔥 Winner</b><span>Running for weeks. They keep paying for it.</span></p><div class="so-drop"></div></div>
        <div class="so-col" data-g="test"><p><b>🌱 Fresh test</b><span>Just launched. Worth watching.</span></p><div class="so-drop"></div></div>
        <div class="so-col" data-g="quiet"><p><b>😴 Quiet</b><span>Running, but nothing says it's working.</span></p><div class="so-drop"></div></div>
      </div>
      <button type="button" class="btn so-go" id="so-go">Sort fizzi's ads <span aria-hidden="true">→</span></button>
    </div>
  </div>
</section>

<section class="st-sec" style="--c:#FFFFFF">
  <div class="wrap st-two rev">
    ${step(3, `The whole brand, <em>on one board.</em>`, "Their offers, the products they push hardest, the languages they speak and where their ads send people. Tap through what Burrow finds.")}
    <div class="bd rv" id="bd">
      <div class="bd-top">${MARK}<b>fizzi</b><span>44 ads · 4 winners</span></div>
      <div class="bd-tabs" role="tablist">${[["offers", "Offers"], ["products", "Top products"], ["lang", "Languages"], ["where", "Where ads go"]].map(([k, t], i) => `<button type="button" role="tab" data-k="${k}" aria-selected="${i === 0}">${t}</button>`).join("")}</div>
      <div class="bd-body" id="bd-body">${BOARD.offers}</div>
    </div>
  </div>
</section>

<section class="st-sec" style="--c:#EAF8EE">
  <div class="wrap st-two">
    ${step(4, `Like a winner? <em>Make your version.</em>`, "Drag it into the Burrow. Make opens with that ad's layout, ready for your product. You can also save it to My Library, or follow the brand to hear about its next ad.")}
    <div class="mk rv" id="mk">
      <div class="mk-card" id="mk-card" tabindex="0" role="button" aria-label="fizzi's winning ad. Drag it into the Burrow, or press Enter">${img("battery", "fizzi's 48-day winner")}<span class="xl-tag win">🔥 Winner · 48 days</span></div>
      <div class="mk-hole" id="mk-hole"><span class="mk-rim"></span><span class="mk-txt">Drop it here</span></div>
      <div class="mk-done" id="mk-done"><p>✨ Make has the layout. Add your product and it writes your version.</p><a class="btn" href="/make">Try Make now <span aria-hidden="true">→</span></a><button type="button" class="mk-again" id="mk-again">Do it again</button></div>
      <ul class="mk-also"><li>📚 Save to My Library</li><li>🔔 Follow fizzi</li></ul>
    </div>
  </div>
</section>
</main>
${outro("spy", `<div class="st-cta" id="get-spy"><h2>Know what's working <em>before you spend a rupee.</em></h2><p class="lede">Spy is a Chrome extension in early access. Leave your email and we'll send it the day it opens.</p>${early("ad-library", "Get early access")}</div>`)}
${footer}
</div>`;
