// /suite/analyze: how Burrow works inside Meta Ads Manager. A before/after slider, a walkthrough, and a live target.
import { img, MARK, nav, hero, step, outro, footer, early } from "./shell";

// fizzi's ads, last 7 days: image, name, spend ₹, ROAS, CTR %, CTR change last 3 vs last 7 days (%), frequency
export type Row = [string, string, number, number, number, number, number];
export const ROWS: Row[] = [
  ["battery", "Battery · TOFU", 18400, 4.6, 2.1, -4, 1.6],
  ["bundle-tiers", "Pick your pack · BOFU", 12100, 3.4, 1.4, -31, 3.2],
  ["three-reasons", "3 reasons · MOFU", 9800, 2.7, 1.2, 6, 1.9],
  ["wanted-poster", "Wanted poster · TOFU", 11200, 1.9, 1.9, -12, 2.1],
  ["us-vs-them", "Us vs them · MOFU", 12750, 1.1, 0.6, -22, 2.8],
  ["ig-comments", "Comments · MOFU", 900, 3.1, 1.8, 0, 1.1],
];

export type Tag = "break" | "win" | "watch" | "too" | "re" | "kill";
export const TAGS: Record<Tag, [string, string]> = { break: ["🚀", "Breakthrough"], win: ["🏆", "Winning"], watch: ["👀", "Watch"], too: ["⏳", "Too early"], re: ["🔁", "Reiterate"], kill: ["✂️", "Kill"] };

// the same rules the page runs live as you move the target
export const verdict = ([, , spend, roas, , dCtr, freq]: Row, t: number): Tag => {
  if (spend < 1500) return "too";
  if (roas >= t * 1.7 && spend >= 10000) return "break";
  if (roas >= t) return dCtr <= -25 || freq >= 3 ? "watch" : "win";
  if (roas >= t * 0.7) return "re";
  return "kill";
};
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

// Meta Ads Manager's ads table. withBurrow adds Burrow's column.
const table = (withBurrow: boolean, t = 2.5) => `<div class="am">
  <div class="am-nav"><span class="am-logo">∞</span><b>Ads Manager</b><span class="am-acct">fizzi · Ad account ▾</span>${withBurrow ? `<span class="am-burrow" data-pin="1">${MARK}Burrow · connected</span>` : ""}<span class="am-date">Last 7 days ▾</span></div>
  <div class="am-tabs"><span>📁 Campaigns</span><span>▦ Ad sets</span><span class="on">▭ Ads</span>${withBurrow ? `<span class="am-target" data-pin="2">🎯 Target ROAS <b class="js-t">${t}</b>×</span>` : ""}</div>
  <div class="am-tools"><span class="am-create">+ Create</span><span>⧉ Duplicate</span><span>✎ Edit</span><span>⋯</span></div>
  <div class="am-t${withBurrow ? " wb" : ""}">
    <div class="am-r am-h"><span></span><span>Ad</span><span>Delivery</span><span>Amount spent</span><span>ROAS</span><span>CTR</span>${withBurrow ? `<span class="am-bh" data-pin="3">${MARK}Burrow</span>` : ""}</div>
    ${ROWS.map((r, i) => { const v = verdict(r, t); return `<div class="am-r" data-i="${i}"><span class="am-tg"><i></i></span><span class="am-ad">${img(r[0])}<b>${r[1]}</b></span><span class="am-dl"><i></i>Active</span><span>${inr(r[2])}</span><span>${r[3].toFixed(1)}</span><span>${r[4].toFixed(1)}%</span>${withBurrow ? `<span><em class="tag ${v}">${TAGS[v][0]} ${TAGS[v][1]}</em></span>` : ""}</div>`; }).join("")}
  </div>
</div>`;

const drawer = `<aside class="am-dr" data-pin="4">
  <div class="am-dr-h">${MARK}<b>Burrow</b><span>Pick your pack · BOFU</span></div>
  <p class="am-dr-v"><em class="tag watch">👀 Watch</em></p>
  <p class="am-dr-k">Why</p><p class="am-dr-p">ROAS 3.4× beats your 2.5×, but CTR fell 31% in the last 3 days and people have seen it 3.2 times. It's getting tired.</p>
  <p class="am-dr-k">Do this</p><p class="am-dr-p">Keep it on. Make a fresh version this week so you have one ready.</p>
</aside>`;

const WALK: [string, string][] = [
  ["Connect once", "Log in with Facebook and pick your ad account. Burrow can only read your ads. It can't change, pause or spend anything."],
  ["Set your target", "Tell Burrow the ROAS you need. Or let it use your account's usual numbers."],
  ["Read the tags", "Every ad gets a tag right in the table: Breakthrough, Winning, Watch, Too early, Reiterate or Kill."],
  ["Open the reason", "Click a tag. Burrow says why in plain words, and what to do next."],
];

export const analyzeMarkup = `<div class="bw tp" data-page="analyze">
${nav("analyze")}
<main>
<section class="st-hero" style="--c:#FFE3F0">
  <div class="wrap">
    ${hero("analyze", `Know which ads to kill <em>before breakfast.</em>`, "Burrow works inside Meta Ads Manager. Every ad gets a tag and a reason in plain words, so your morning check takes two minutes, not an hour of spreadsheets.", `<a class="btn" href="#get-analyze">Get early access <span aria-hidden="true">→</span></a>`)}
    <div class="ba" id="ba" style="--x:50%">
      <div class="ba-l ba-before"><span class="ba-tag">Ads Manager on its own</span><div class="ba-shot">${table(false)}</div></div>
      <div class="ba-l ba-after"><span class="ba-tag on">With Burrow</span><div class="ba-shot">${table(true)}</div></div>
      <div class="ba-h" id="ba-h" role="slider" tabindex="0" aria-label="Drag to compare Ads Manager with and without Burrow" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><span>⟷</span></div>
      <p class="ba-hint">👆 Drag the handle to compare</p>
    </div>
  </div>
</section>

<section class="st-sec" style="--c:#FFFFFF">
  <div class="wrap">
    <div class="st-step-h rv center"><span class="st-n">how it works</span><h2>Four steps. <em>Then it's every morning.</em></h2></div>
    <div class="wk rv" id="wk">
      <ol class="wk-list">${WALK.map(([h, p], i) => `<li><button type="button" data-k="${i + 1}" aria-pressed="${i === 0}"><span class="wk-n">${i + 1}</span><span><b>${h}</b><small>${p}</small></span></button></li>`).join("")}</ol>
      <div class="wk-shot" id="wk-shot" data-k="1"><div class="ba-shot">${table(true)}${drawer}</div>${[1, 2, 3, 4].map((k) => `<span class="wk-pin" data-k="${k}">${k}</span>`).join("")}</div>
    </div>
  </div>
</section>

<section class="st-sec" style="--c:#F1ECFF">
  <div class="wrap">
    ${step("try it", `Move your target. <em>Watch the tags change.</em>`, "Burrow judges every ad against the number you need, not someone else's average. Drag the target and see how the calls change.")}
    <div class="lv rv" id="lv">
      <div class="lv-ctl">
        <div class="lv-mode" role="group" aria-label="What to judge against"><button type="button" data-m="mine" aria-pressed="true">My target</button><button type="button" data-m="usual" aria-pressed="false">My account's usual</button></div>
        <label class="lv-sl"><span>Target ROAS <b id="lv-t">2.5</b>×</span><input type="range" id="lv-r" min="1.5" max="4.5" step="0.1" value="2.5"></label>
        <p class="lv-usual" id="lv-usual">Your account's 30-day ROAS is <b>2.2×</b>. Burrow judges against that.</p>
      </div>
      <div class="lv-grid">
        <div class="lv-rows" id="lv-rows"></div>
        <aside class="lv-why" id="lv-why"></aside>
      </div>
    </div>
  </div>
</section>

<section class="st-sec" style="--c:#FFFFFF">
  <div class="wrap st-two">
    ${step("then", `Tired ad? <em>Remake it in one click.</em>`, "When an ad is tagged Reiterate, Burrow sends it to Make with what worked and what didn't. You get a fresh version with a new first line, ready to test.")}
    <div class="re rv">
      <div class="re-from">${img("wanted-poster")}<em class="tag re">🔁 Reiterate</em><small>CTR down 12%, hook is tired</small></div>
      <span class="re-arrow" aria-hidden="true">→</span>
      <div class="re-to">${img("missing-poster")}<em class="tag new">✨ Fresh version</em><small>Same idea, new first line</small></div>
    </div>
  </div>
</section>
</main>
${outro("analyze", `<div class="st-cta" id="get-analyze"><h2>Your two-minute <em>morning check.</em></h2><p class="lede">Analyze is a Chrome extension in early access. Leave your email and we'll send it the day it opens.</p>${early("ads-manager", "Get early access")}</div>`)}
${footer}
</div>`;
