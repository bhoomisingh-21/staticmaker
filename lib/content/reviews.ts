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
  return `<figure class="rv-card" data-r="up" style="--i:${i % 3}">
    ${r.stars ? `<div class="rv-stars" aria-label="${r.stars} out of 5">${"★".repeat(r.stars)}<span>${"★".repeat(5 - r.stars)}</span></div>` : ""}
    <blockquote>“${esc(r.quote)}”</blockquote>
    ${r.result ? `<span class="rv-result">${esc(r.result)}</span>` : ""}
    <figcaption>${r.photo ? `<img src="${esc(r.photo)}" alt="" loading="lazy">` : `<i style="background:${TINTS[i % TINTS.length]}">${esc(initials(r.name))}</i>`}<span><b>${esc(r.name)}</b>${esc(r.role)}, ${esc(r.brand)}</span></figcaption>
  </figure>`;
}

// The reviews section of the homepage: real reviews when there are some, an honest invite when there aren't
export function reviewsHtml(): string {
  if (REVIEWS.length) {
    return `<section class="band" id="reviews" data-bg="#FFFFFF" data-fg="#121214">
  <div class="wrap">
    <p class="h note" data-r="up">from brands using it</p>
    <h2 class="t2 d" data-r="up">Brands that <span class="s">stopped the scroll.</span></h2>
    <div class="rv-grid">${REVIEWS.map(card).join("")}</div>
  </div>
</section>`;
  }
  const ghost = (k: number) => `<div class="rv-card rv-ghost" data-r="up" style="--i:${k}" aria-hidden="true">
      <div class="rv-stars">★★★★★</div>
      <div class="rv-lines"><span></span><span></span><span style="width:62%"></span></div>
      <div class="rv-who"><i></i><span><b>Your brand</b>Founder, yourbrand.in</span></div>
    </div>`;
  return `<section class="band" id="reviews" data-bg="#FFFFFF" data-fg="#121214">
  <div class="wrap">
    <p class="h note" data-r="up">founding brands wanted</p>
    <h2 class="t2 d" data-r="up">Your review <span class="s">could live here.</span></h2>
    <p class="lede" data-r="up">We're opening makestatics to our first 50 Indian D2C brands. Make your free ads, run one on Meta, and tell us honestly how it did. We'll feature your brand and your words right here.</p>
    <div class="rv-grid">
      ${ghost(0)}
      <div class="rv-card rv-how" data-r="up" style="--i:1">
        <p class="h">how to get featured</p>
        <ol><li><b>Make 10 free ads</b> from your product link.</li><li><b>Run one on Meta</b> for a week.</li><li><b>Send us the result</b>, good or bad.</li></ol>
        <a class="btn" href="/make">Become a founding brand <span class="arr">→</span></a>
      </div>
      ${ghost(2)}
    </div>
  </div>
</section>`;
}
