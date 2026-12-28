// Customer reviews on the homepage. Add REAL ones only, with the customer's permission:
// made-up reviews mislead buyers and break consumer-protection rules (India's CCPA guidelines on fake reviews).
// While this list is empty, the homepage shows a "Become a founding brand" invite instead.
//
// Example entry (copy it, fill it with a real customer's words):
// { quote: "We made a month of Meta ads in one evening.", name: "Priya S.", role: "Founder", brand: "glowe.in", result: "CTR 1.8% → 2.6%", stars: 5 },
export type Review = {
  quote: string;   // their exact words
  name: string;    // as they want it shown
  role: string;    // "Founder", "Growth lead"…
  brand: string;   // their brand or site
  result?: string; // a real, checkable number, if they shared one
  stars?: 1 | 2 | 3 | 4 | 5;
  photo?: string;  // a URL to their photo or logo, with permission
};

export const REVIEWS: Review[] = [];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const initials = (n: string) => n.split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
const TINTS = ["#FF8CC6", "#FFC21A", "#D7FF3A", "#8FB4E8", "#B9A7E8", "#FF5A1F"];

function card(r: Review, i: number) {
  return `<figure class="rv-card r">
    ${r.stars ? `<div class="rv-stars" aria-label="${r.stars} out of 5">${"★".repeat(r.stars)}<span>${"★".repeat(5 - r.stars)}</span></div>` : ""}
    <blockquote>“${esc(r.quote)}”</blockquote>
    ${r.result ? `<span class="rv-result">${esc(r.result)}</span>` : ""}
    <figcaption>${r.photo ? `<img src="${esc(r.photo)}" alt="" loading="lazy">` : `<i style="background:${TINTS[i % TINTS.length]}">${esc(initials(r.name))}</i>`}<span><b>${esc(r.name)}</b>${esc(r.role)}, ${esc(r.brand)}</span></figcaption>
  </figure>`;
}

// The reviews section of the homepage: real reviews when there are some, an honest invite when there aren't
export function reviewsHtml(): string {
  if (REVIEWS.length) {
    return `<section class="sec" id="reviews">
  <div class="wrap">
    <div class="head r"><p class="eyebrow">from brands using burrow</p><h2>Brands that stopped the scroll.</h2></div>
    <div class="rv-grid">${REVIEWS.map(card).join("")}</div>
  </div>
</section>`;
  }
  const blank = (i: number) => `<figure class="rv-card rv-blank r" style="--i:${i}"><div class="rv-stars" aria-hidden="true">★★★★★</div><blockquote>“Your words go here.”</blockquote><figcaption><i style="background:${TINTS[i % TINTS.length]}">?</i><span><b>Your name</b>Founder, your brand</span></figcaption></figure>`;
  return `<section class="sec" id="reviews" data-bg="#FFF8EE" data-fg="#17110D">
  <div class="wrap">
    <div class="head r center"><p class="eyebrow">reviews</p><h2>Your brand could be <em>our first review.</em></h2><p class="lede">We're opening burrow to 50 founding D2C brands. Try it, run one ad, tell us honestly how it did.</p></div>
    <div class="rv-grid">${[0, 1, 2].map(blank).join("")}</div>
    <p class="rv-cta r"><a class="btn" href="/make">Become a founding brand →</a></p>
  </div>
</section>`;
}
