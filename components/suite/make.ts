// /suite/make: how the static ad maker works, with a drag-and-drop ad kitchen.
import { img, nav, hero, step, outro, footer } from "./shell";

// three example products, each with layouts made for it: [image, layout name, funnel stage]
type Lay = [string, string, "tofu" | "mofu" | "bofu"];
export const PRODUCTS: { k: string; brand: string; name: string; link: string; price: string; colors: string[]; lays: Lay[] }[] = [
  { k: "fizzi", brand: "fizzi", name: "Cherry Pop Soda", link: "fizzi.in/cherry-pop", price: "₹540 · 6-pack", colors: ["#C8102E", "#FFD23F", "#17110D", "#FFF6E9"], lays: [["battery", "Battery", "tofu"], ["wanted-poster", "Wanted poster", "tofu"], ["red-flags", "Red flags", "tofu"], ["three-reasons", "3 reasons", "mofu"], ["us-vs-them", "Us vs them", "mofu"], ["ig-comments", "Comments", "mofu"], ["bundle-tiers", "Pick your pack", "bofu"], ["order-summary", "Order summary", "bofu"]] },
  { k: "strd", brand: "strd", name: "Everyday Canvas Sneaker", link: "strd.in/canvas-sneaker", price: "₹2,499", colors: ["#E8622C", "#F4EDE1", "#2B2B2B", "#9DB7A5"], lays: [["audience-callout", "Callout", "tofu"], ["sticky-note", "Sticky note", "tofu"], ["whatsapp-chat", "WhatsApp chat", "mofu"], ["review-hero", "Review", "mofu"], ["results-timeline", "Timeline", "mofu"], ["price-drop", "Price drop", "bofu"], ["guarantee", "Guarantee", "bofu"], ["shipping-label", "Shipping label", "bofu"]] },
  { k: "scoopd", brand: "scoop'd", name: "Cherry Swirl Froyo", link: "scoopd.in/cherry-swirl", price: "₹349 a tub", colors: ["#E23B5A", "#FDE8EE", "#1B1B1B", "#7A3BE2"], lays: [["notes-app", "Notes app", "tofu"], ["meme-caption", "Meme", "tofu"], ["stat-hero", "Big stat", "mofu"], ["tweet-review", "Tweet", "mofu"], ["receipt", "Receipt", "mofu"], ["final-call", "Final call", "bofu"], ["stock-bar", "Stock bar", "bofu"], ["apology-letter", "Apology letter", "bofu"]] },
];

const HOOKS = ["Your energy at 4pm: 8% without, 92% with Cherry Pop", "WANTED: one soda that tastes like actual cherries", "5 red flags your 4pm drink is the problem", "Soda that's actually good for you", "Bought one 6-pack. Now it's 3 a month."];

export const makeMarkup = `<div class="bw tp" data-page="make">
${nav("make")}
<main>
<section class="st-hero" style="--c:#F4FFD1">
  <div class="wrap">
    ${hero("make", `One product link.<br><em>A week of ads.</em>`, "Paste your product link. Burrow reads your page, writes the hooks and builds ads that look like real posts, with your real product and your colours.", `<form class="start" id="start" autocomplete="off"><label class="sr" for="site">Your website or product link</label><input id="site" name="site" type="text" inputmode="url" placeholder="yourbrand.com" required><button class="btn" type="submit">Make my ads <span aria-hidden="true">→</span></button></form>`)}
    <div class="kt" id="kt">
      <div class="kt-prod" role="tablist" aria-label="Pick a product">${PRODUCTS.map((p, i) => `<button type="button" role="tab" data-k="${p.k}" aria-selected="${i === 0}">${img(p.lays[0][0])}<span><b>${p.brand}</b><small>${p.name}</small></span></button>`).join("")}</div>
      <div class="kt-stage">
        <div class="kt-frame" id="kt-frame" data-size="45"><div class="kt-ad" id="kt-ad">${img(PRODUCTS[0].lays[0][0], "An ad made with Burrow")}</div><span class="kt-drop">Drop the layout here</span></div>
        <div class="kt-sizes" role="group" aria-label="Ad size">${[["11", "1:1", "Feed"], ["45", "4:5", "Feed"], ["916", "9:16", "Stories, Reels"]].map(([k, t, w]) => `<button type="button" data-s="${k}" aria-pressed="${k === "45"}"><b>${t}</b><small>${w}</small></button>`).join("")}</div>
      </div>
      <div class="kt-shelf">
        <p class="kt-shelf-h">👆 Drag a layout onto the phone</p>
        <div class="kt-funnel" role="group" aria-label="Funnel stage">${[["all", "All"], ["tofu", "TOFU"], ["mofu", "MOFU"], ["bofu", "BOFU"]].map(([k, t]) => `<button type="button" data-f="${k}" aria-pressed="${k === "all"}">${t}</button>`).join("")}</div>
        <div class="kt-lays" id="kt-lays"></div>
      </div>
    </div>
  </div>
</section>

<section class="st-sec" style="--c:#FFFFFF">
  <div class="wrap st-two">
    ${step(1, `Paste a link. <em>Burrow reads the page.</em>`, "Your product's name, price, photos and colours come straight from your store. Before the first ad, Burrow checks the price with you, so no ad says the wrong number.")}
    <div class="rd rv" id="rd">
      <div class="rd-box"><span>🔗</span><b>fizzi.in/cherry-pop</b><button type="button" class="btn sm" id="rd-go">Read it</button></div>
      <div class="rd-out" id="rd-out">
        <div class="rd-c" style="--i:0"><small>Product</small><b>Cherry Pop Soda</b></div>
        <div class="rd-c" style="--i:1"><small>Price</small><b>₹540 · 6-pack</b></div>
        <div class="rd-c rd-ph" style="--i:2"><small>Photos</small><span>${["battery", "wanted-poster", "billboard"].map((id) => img(id)).join("")}</span></div>
        <div class="rd-c" style="--i:3"><small>Colours</small><span class="rd-sw">${PRODUCTS[0].colors.map((c) => `<i style="background:${c}"></i>`).join("")}</span></div>
        <div class="rd-q" style="--i:4"><span>🐇</span><p>Should the ads say <b>₹540 for a 6-pack</b>?</p><span class="rd-a"><button type="button">Yes</button><button type="button">Change it</button></span></div>
      </div>
    </div>
  </div>
</section>

<section class="st-sec" style="--c:#FFF3CC">
  <div class="wrap st-two rev">
    ${step(2, `Swipe the hooks. <em>Keep the good ones.</em>`, "Burrow researches your product and writes hook ideas for strangers, comparers and almost-buyers. Swipe right to keep one, left to skip it.")}
    <div class="sw rv" id="sw">
      <div class="sw-stack" id="sw-stack">${HOOKS.map((h, i) => `<div class="sw-c" style="--i:${i}" data-i="${i}"><small>Hook ${i + 1} of ${HOOKS.length}</small><p>“${h}”</p><span class="sw-yes">KEEP</span><span class="sw-no">SKIP</span></div>`).join("")}<div class="sw-end"><b id="sw-n">0</b> hooks kept. Burrow turns each one into an ad.<button type="button" class="sw-again" id="sw-again">Swipe again</button></div></div>
      <div class="sw-btns"><button type="button" data-d="-1" aria-label="Skip">✕</button><button type="button" data-d="1" aria-label="Keep">♥</button></div>
    </div>
  </div>
</section>

<section class="st-sec" style="--c:#FFFFFF">
  <div class="wrap st-two">
    ${step(3, `Pick a layout, <em>or copy any ad's.</em>`, "Start from a template, or pick any of 300+ real statics from top brands and Burrow copies its layout with your product. Then change any word and download every size.")}
    <div class="cp rv">
      <div class="cp-fan">${["s001", "s010", "s020", "s030", "s014"].map((id, i) => `<img src="/statics/thumb/${id}.webp" alt="" loading="lazy" style="--i:${i}" draggable="false">`).join("")}</div>
      <a class="btn ghost" href="/templates">Browse the templates <span aria-hidden="true">→</span></a>
    </div>
  </div>
</section>
</main>
${outro("make", `<div class="st-cta"><h2>Your next ad is <em>one link away.</em></h2><p class="lede">Make is live. Paste your product link and see your first ads.</p><a class="btn big" href="/make">Make my ads <span aria-hidden="true">→</span></a></div>`)}
${footer}
</div>`;
