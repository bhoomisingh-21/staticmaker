// The three tool pages, each told as one short film: a pinned stage that plays real Burrow screens scene by scene.
// Brand names and numbers in the screens are blurred. Scroll, tap a chapter, drag the timeline or press play.
import { img, MARK, nav, outro, footer, early, TOOLS, type Tool } from "./shell";

// a screen: picture, its size, and the part to look at, as fractions of the picture [left, top, right, bottom]
type Shot = { src: string; w: number; h: number; f: [number, number, number, number]; tall?: boolean };
type Scene = { t: string; p: string; shot: Shot; dock?: "adlib" | "am" | "bd" };
// a demo video of the tool: its file, a still to show before it plays, and the second each scene starts
type Video = { src: string; poster: string; at: number[]; dur: number };
type Film = { h1: string; lede: string; scenes: Scene[]; endH: string; endCta: string; video?: Video };
const V = (name: string, at: number[], dur: number): Video => ({ src: `/suite/video/${name}.mp4`, poster: `/suite/video/${name}.webp`, at, dur });

const S = (src: string, w: number, h: number, f: [number, number, number, number], tall = false): Shot => ({ src: `/suite/${src}.webp`, w, h, f, tall });

export const FILMS: Record<Tool, Film> = {
  spy: {
    h1: `Their winning ads, <em>x&#8209;rayed.</em>`,
    lede: "Burrow sits beside Meta's Ad Library and reads a brand's ads for you.",
    scenes: [
      { t: "Open any brand", p: "Burrow opens beside Meta's Ad Library. Type a brand's name or website.", dock: "adlib", shot: S("spy-search", 740, 1596, [0.02, 0.06, 0.98, 0.13], true) },
      { t: "Every ad, read", p: "Winners, fresh tests and quiet ads, counted in seconds. The longest-running ones come first.", dock: "adlib", shot: S("spy-brand", 755, 1600, [0.03, 0.29, 0.84, 0.55], true) },
      { t: "The whole brand, on one board", p: "What they push, their main offer, the format that wins, and what's new this week.", shot: S("spy-overview", 1560, 1590, [0.02, 0.27, 0.88, 0.42]) },
      { t: "Winners float up", p: "Every ad sorted into Winner, Fresh test and Quiet. Winners are the ads they keep paying for.", shot: S("spy-signal", 1576, 1198, [0.02, 0.47, 0.66, 0.88]) },
      { t: "Filter every ad", p: "Winners only, one format, one button or one landing page. Longest running first.", shot: S("spy-board", 1578, 1600, [0.01, 0.25, 0.83, 0.37]) },
      { t: "Their offers, side by side", p: "Every price and discount they run, strongest first. Tap one to see its ads.", shot: S("spy-offers", 1588, 1594, [0.02, 0.2, 0.98, 0.77]) },
      { t: "What they push hardest", p: "Their top products, ranked by how many ads and how many days.", shot: S("spy-products", 1592, 1588, [0.02, 0.2, 0.97, 0.77]) },
    ],
    video: V("spy", [0, 2.3, 5.3, 8.5, 11.4, 14.4, 17.2], 20),
    endH: `Know what's working <em>before you spend a rupee.</em>`,
    endCta: early("ad-library", "Get early access"),
  },
  analyze: {
    h1: `Know which ads to kill <em>before breakfast.</em>`,
    lede: "Burrow works inside Meta Ads Manager. It only reads, and your numbers stay in your browser.",
    scenes: [
      { t: "Open Ads Manager", p: "Burrow opens beside your ads and sorts every one of them in seconds.", dock: "am", shot: S("an-reading", 820, 1600, [0.06, 0.09, 0.94, 0.35], true) },
      { t: "Your account at a glance", p: "ROAS, spend, orders and CPM against your own best, then a count of every tag.", dock: "am", shot: S("an-overview", 799, 1600, [0.02, 0.13, 0.98, 0.37], true) },
      { t: "Every ad gets a call", p: "Breakthrough, Winning, Watch, Too early, Reiterate or Kill, right next to the ad's name.", shot: S("an-table", 1164, 748, [0.44, 0.12, 0.87, 0.95]) },
      { t: "Hover for the full story", p: "Hook, hold, CPM and the step where buyers drop, in one small card.", shot: S("an-hover", 1492, 918, [0.32, 0.40, 0.84, 0.90]) },
      { t: "See where people drop off", p: "From reach to paid, Burrow finds the step that breaks and says what to try next.", shot: S("an-funnel", 806, 1102, [0.03, 0.0, 0.97, 0.58], true) },
      { t: "Who, where, placement, device", p: "Pick any dates and see which audience, place and placement is winning.", dock: "bd", shot: S("an-breakdown", 792, 248, [0.02, 0.04, 0.99, 0.95]) },
      { t: "Tired ad? Get new angles", p: "When the idea worked but the ad got tired, one tap opens fresh angles to test.", shot: S("an-funnel", 806, 1102, [0.04, 0.8, 0.96, 0.92], true) },
    ],
    video: V("analyze", [0, 4.0, 6.7, 9.3, 12.0, 14.8, 17.6], 22),
    endH: `Your two-minute <em>morning check.</em>`,
    endCta: early("ads-manager", "Get early access"),
  },
  make: {
    h1: `One product link. <em>A week of ads.</em>`,
    lede: "Paste your product. Burrow writes the ideas and makes the statics, with your real product.",
    scenes: [
      { t: "Tell Burrow what you sell", p: "Paste a product link, or add a photo.", shot: S("mk-start", 1889, 829, [0.3, 0.24, 0.86, 0.74]) },
      { t: "Pick how to make it", p: "Product photos, an AI ad, or a template where every word stays editable.", shot: S("mk-mode", 1224, 590, [0.21, 0.17, 0.51, 0.65]) },
      { t: "Burrow reads your product", p: "Name, price, photos, logo and brand colours, straight from your page.", shot: S("mk-read", 1493, 842, [0.19, 0.15, 0.66, 0.7]) },
      { t: "Pick an idea", p: "Ideas for strangers, comparers and buyers, each with why it works.", shot: S("mk-ideas", 1361, 734, [0.24, 0.15, 0.88, 0.98]) },
      { t: "Your ad, made", p: "Say what you want in plain words. Burrow makes the static.", shot: S("mk-ad", 1309, 614, [0.18, 0.0, 0.9, 0.95]) },
      { t: "Change any word, any size", p: "Edit the words for free, switch 1:1, 4:5 or 9:16, and download.", shot: S("mk-edit", 1263, 679, [0.29, 0.07, 0.97, 1.0]) },
      { t: "Or just product photos", p: "Clean listing photos of your real product, with your logo on top.", shot: S("mk-photo", 1317, 808, [0.27, 0.2, 0.58, 0.82]) },
    ],
    video: V("make", [0, 4.0, 6.7, 9.7, 12.6, 15.2, 18.6], 22),
    endH: `Your next ad is <em>one link away.</em>`,
    endCta: `<form class="start" id="start" autocomplete="off"><label class="sr" for="site">Your website or product link</label><input id="site" name="site" type="text" inputmode="url" placeholder="yourbrand.com" required><button class="btn" type="submit">Make my ads <span aria-hidden="true">→</span></button></form>`,
  },
};

// Meta's Ad Library, drawn, with a made-up brand: the page Burrow docks beside
const ADLIB = `<div class="dk-page dk-adlib" aria-hidden="true">
  <div class="dk-top"><b>Ad Library</b><span class="dk-q">🔍 fizzi</span><span class="dk-sel">India ▾</span><span class="dk-sel">All ads ▾</span></div>
  <p class="dk-meta">~44 results</p>
  <div class="dk-grid">${["battery", "billboard", "three-reasons", "wanted-poster", "bundle-tiers", "red-flags"].map((id) => `<div class="dk-card"><p><i></i>Active</p><p class="dk-pg"><span>f</span>fizzi · Sponsored</p>${img(id)}</div>`).join("")}</div>
</div>`;
// Meta Ads Manager, drawn, with made-up ads
const AM = `<div class="dk-page dk-am" aria-hidden="true">
  <div class="dk-amtop"><span class="dk-logo">∞</span><b>Ads Manager</b><span class="dk-sel">Ad account ▾</span></div>
  <div class="dk-tabs"><span>Campaigns</span><span>Ad sets</span><span class="on">Ads</span></div>
  <div class="dk-rows">${["battery", "bundle-tiers", "three-reasons", "wanted-poster", "us-vs-them", "ig-comments", "missing-poster"].map((id, i) => `<div class="dk-row"><i class="dk-tg"></i>${img(id)}<span class="dk-bar" style="--w:${[62, 48, 55, 40, 58, 35, 50][i]}%"></span><span class="dk-bar s"></span></div>`).join("")}</div>
</div>`;

// what the breakdown shows once you pick: drawn, no numbers
const BD = `<div class="dk-bd" aria-hidden="true"><p class="dk-bdh">Winning right now <span>for your picked dates</span></p>${[
  ["Who", "Women, young adults", "Scale", 86, "g"], ["Where", "Mumbai and Pune", "Scale", 74, "g"], ["Placement", "Instagram Reels", "Scale", 68, "g"],
  ["Device", "Mobile", "Keep", 52, "y"], ["Placement", "Audience Network", "Cut", 18, "r"],
].map(([k, v, t, w, c]) => `<div class="dk-bdr"><small>${k}</small><b>${v}</b><span class="dk-bdb"><i style="--w:${w}%" class="${c}"></i></span><em class="${c}">${t}</em></div>`).join("")}</div>`;

const shot = (s: Shot, i: number, bd = false) => `<figure class="sh${s.tall ? " tall" : ""}"${bd ? ` style="aspect-ratio:${s.w}/${s.h};flex:none"` : ""} data-w="${s.w}" data-h="${s.h}" data-f="${s.f.join(",")}"><img src="${s.src}" alt="" width="${s.w}" height="${s.h}" draggable="false"${i > 1 ? ' loading="lazy"' : ""}><span class="sh-hot" aria-hidden="true"><i></i></span></figure>`;

const view = (sc: Scene, i: number) => `<div class="fv${sc.dock === "bd" ? " bd" : sc.dock ? " dock" : ""}" data-i="${i}" aria-hidden="${i ? "true" : "false"}">
  <div class="fv-bar"><i></i><i></i><i></i><span>${sc.dock === "adlib" ? "facebook.com/ads/library" : sc.dock === "am" ? "adsmanager.facebook.com" : "Burrow"}</span></div>
  <div class="fv-body">${sc.dock === "adlib" ? ADLIB : sc.dock === "am" ? AM : ""}${shot(sc.shot, i, sc.dock === "bd")}${sc.dock === "bd" ? BD : ""}</div>
</div>`;

// the demo video in place of the screens: muted, plays inline, the film strip around it stays the same
const videoView = (v: Video, name: string) => `<div class="fv vid on" data-i="0"><div class="fv-body"><video class="fm-vid" id="fm-vid" src="${v.src}" poster="${v.poster}" data-at="${v.at.join(",")}" width="1280" height="832" muted playsinline loop preload="metadata" aria-label="A short video of ${name} at work"></video></div></div>`;

export const filmMarkup = (tool: Tool) => {
  const F = FILMS[tool], T = TOOLS[tool], n = F.scenes.length;
  return `<div class="bw fp" data-page="${tool}" style="--c:${T.c}">
${nav(tool)}
<main>
<section class="fm${F.video ? " vid" : ""}" id="fm" style="--n:${n}">
  <div class="fm-stage">
    <div class="wrap fm-in">
      <div class="fm-side">
        <p class="fm-eye"><span class="fm-dot">${T.icon}</span><b>${T.name}</b><span>${T.sub}</span></p>
        <h1>${F.h1}</h1>
        <p class="fm-lede">${F.lede}</p>
        <ol class="fm-ch" id="fm-ch">${F.scenes.map((sc, i) => `<li><button type="button" data-i="${i}" aria-current="${i === 0}"><span class="fm-num">${String(i + 1).padStart(2, "0")}</span><span class="fm-txt"><b>${sc.t}</b><small>${sc.p}</small></span></button></li>`).join("")}</ol>
      </div>
      <div class="fm-screen">
        <div class="fm-film"><span class="fm-fno" id="fm-fno" aria-hidden="true">01</span><div class="fm-views" id="fm-views">${F.video ? videoView(F.video, T.name) : F.scenes.map(view).join("") + `<span class="fm-cursor" id="fm-cursor" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 2l15 9-6.5 1.5L16 20l-3 1.5-3.4-7.4L4 18z"/></svg></span>`}</div></div>
        <div class="fm-cap" id="fm-cap" aria-live="polite"><b>${F.scenes[0].t}</b><span>${F.scenes[0].p}</span></div>
        <div class="fm-ctl">
          <button type="button" class="fm-play" id="fm-play" aria-label="Play">▶</button>
          <div class="fm-time" id="fm-time" role="slider" tabindex="0" aria-label="Scene" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="1">
            ${F.scenes.map((_, i) => F.video ? `<i style="left:${((F.video.at[i] / F.video.dur) * 100).toFixed(2)}%"></i>` : `<i style="--i:${i}"></i>`).join("")}
            <span class="fm-fill" id="fm-fill"></span>
            <span class="fm-knob" id="fm-knob">${MARK}</span>
          </div>
          <span class="fm-count" id="fm-count">1 / ${n}</span>
          <button type="button" class="fm-nx" data-d="-1" aria-label="Previous scene">‹</button><button type="button" class="fm-nx" data-d="1" aria-label="Next scene">›</button>
        </div>
      </div>
    </div>
  </div>
</section>
</main>
${outro(tool, F.endH, F.endCta)}
${footer}
</div>`;
};
