"use client";
// /make as a conversation: history on the left, chat in the middle, the live ad on the right.
// Same engine as before: product links, 39 code-drawn templates, AI words, AI photoshoot, PNG export.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { getFontEmbedCSS, toPng } from "html-to-image";
import AdFrame from "@/components/ad/AdFrame";
import { DIMS, STAGES, fillSlots, fillWords, renderAd as renderAdRaw, templateById, templates, type AdData, type Brand, type Lang, type Product, type Size, type Stage, type Template } from "@/lib/templates";
import { addExtras, readAsk, readCta, shows, CORNERS, type Corner, type Extras } from "@/lib/templates/extras";
import { designCopyPrompt, designPrompt, fillPrompt, keepReviewsReal, photoPrompt, planPrompt, type DesignCopy, type Plan } from "@/lib/templates/prompts";
import { dropImage, getImage, putImage } from "@/lib/client/imageStore";
import { cleanPlan, directorPrompt, type DirectorPlan } from "@/lib/templates/director";
import { fileToData, proxied, saveAs, shrink } from "@/lib/client/images";
import { cutout } from "@/lib/client/cutout";
import { cleanLogo, cutProduct, objectGrid, type ObjGrid } from "@/lib/client/segment";
import { fitText } from "@/lib/client/fitText";
import { clearOfProduct } from "@/lib/client/clearSpace";
import { fixContrast } from "@/lib/client/contrast";
import { remixAd, RemixQuota, sameProduct } from "@/lib/client/remixJob";
import { bestPhoto, productRef } from "@/lib/client/productRef";
import { drawRefAd, placeExact, type RefSpec } from "@/lib/client/refCopy";
import { sameImage } from "@/lib/client/sameImage";
import { canRemix, remixKind } from "@/lib/statics/remix";
import type { Layer, Spec } from "@/lib/statics/engine";
import { applyTweak, lightTweak, cutFlatBg, cropTo, extendLooksReal, extendCompose, extendFrame, logoLikeness, logoPosFrom, logoPosName, refit, stampLogo, quickEditFrom, drawQuickEdit, type LogoPos } from "@/lib/client/adCanvas";
import TextFix, { type Swap } from "@/components/make/TextFix";
import WaitBox from "@/components/make/WaitBox";
import { puterJson, puterPhoto, puterReady } from "@/lib/client/puter";
import { ALL_PRESETS, presetsFor, sceneKind, cleanShotPlan, isPhotoAsk, localShotPlan, shotImagePrompt, shotPlanPrompt, type ShotPlan } from "@/lib/photo/shots";
import { matchRecipe, type Facts } from "@/lib/photo/recipes";
import { track } from "@/lib/client/track";
import { CAT_GROUP, CAT_GROUPS, SCENE_GROUPS, backdropPrompt, mixAsk, sceneAsk, scenesFor, type Scene } from "@/lib/photo/scenes";
import { LISTINGS, listingById, listingSize } from "@/lib/photo/listing";
import { PROP_GEO, PROP_SCENES, paintBackdrop, propById } from "@/lib/photo/props";
const isFree = (id: string) => id.startsWith("ls-") || id.startsWith("pp-");
import type { Adj } from "@/lib/templates/types";
import type { BrandKit, Product as KitProduct } from "@/lib/maker/brandParse";
import type { PageProduct } from "@/lib/maker/productParse";
import { productKind, libraryFor, quickIdeas, type CompAd, type Idea, type IdeaResearch } from "@/lib/maker/ideas";
import { bestFits, KIND_LABEL, readProduct } from "@/lib/statics/fit";
import { deleteStudio, getStudio, listStudio, studioPieces, type OldChat } from "@/lib/client/studioHistory";

// a short stable key for a text (saved scenes)
const hashStr = (t: string) => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
// The free way only (no photo model): the real product cut-out standing on an empty scene, as one photo:
// big (about half the frame), its ragged edge trimmed, a dark contact shadow and a soft ambient one where it
// touches the surface, a faint reflection, and the scene's own light and colour on it.
type StandOpts = { glossy?: boolean; foot?: number; maxW?: number; maxH?: number; soft?: boolean };
async function standOn(bg: string, cut: string, o: boolean | StandOpts = false): Promise<string> {
  const op: StandOpts = typeof o === "boolean" ? { glossy: o } : o, glossy = !!op.glossy;
  const load = (u: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = u; });
  const [b, p] = await Promise.all([load(bg), load(cut)]);
  const W = b.naturalWidth, H = b.naturalHeight, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d")!; x.drawImage(b, 0, 0, W, H);
  const foot = H * (op.foot || 0.85);
  if (op.soft) { // the listing look: everything behind the product melts into a soft blur, the surface it stands on stays crisp
    const bc = document.createElement("canvas"); bc.width = W; bc.height = H; const bx = bc.getContext("2d")!;
    bx.filter = `blur(${Math.round(W * 0.014)}px)`; bx.drawImage(b, 0, 0, W, H); bx.filter = "none";
    bx.globalCompositeOperation = "destination-in"; const mg = bx.createLinearGradient(0, 0, 0, H);
    const f1 = Math.max(0.05, foot / H - 0.26), f2 = Math.max(f1 + 0.02, foot / H - 0.06);
    mg.addColorStop(0, "rgba(0,0,0,1)"); mg.addColorStop(f1, "rgba(0,0,0,1)"); mg.addColorStop(f2, "rgba(0,0,0,0)"); mg.addColorStop(1, "rgba(0,0,0,0)");
    bx.fillStyle = mg; bx.fillRect(0, 0, W, H); x.drawImage(bc, 0, 0);
  }
  // the scene's light: its average colour and brightness around where the product stands
  const sm = document.createElement("canvas"); sm.width = sm.height = 16; const sx = sm.getContext("2d", { willReadFrequently: true })!; sx.drawImage(b, 0, 0, 16, 16);
  const sp = sx.getImageData(0, 4, 16, 12).data; let r = 0, g = 0, bl = 0; for (let i = 0; i < sp.length; i += 4) { r += sp[i]; g += sp[i + 1]; bl += sp[i + 2]; } const n = sp.length / 4; r /= n; g /= n; bl /= n;
  const sceneLum = 0.299 * r + 0.587 * g + 0.114 * bl;
  // the cut-out with a clean edge: faint pixels dropped, then one pixel eaten off the outline
  const k = Math.min((W * (op.maxW || 0.72)) / p.naturalWidth, (H * (op.maxH || (H > W ? 0.54 : 0.62))) / p.naturalHeight), pw = Math.round(p.naturalWidth * k), ph = Math.round(p.naturalHeight * k);
  const pc = document.createElement("canvas"); pc.width = pw; pc.height = ph; const px = pc.getContext("2d", { willReadFrequently: true })!;
  px.imageSmoothingQuality = "high"; px.drawImage(p, 0, 0, pw, ph);
  const id = px.getImageData(0, 0, pw, ph), d = id.data, a = new Uint8ClampedArray(pw * ph);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] < 110 ? 0 : d[i * 4 + 3];
  let pl = 0, pn = 0;
  for (let yy = 0; yy < ph; yy++) for (let xx = 0; xx < pw; xx++) {
    const i = yy * pw + xx; let m = a[i];
    if (m) { m = Math.min(m, xx ? a[i - 1] : 0, xx < pw - 1 ? a[i + 1] : 0, yy ? a[i - pw] : 0, yy < ph - 1 ? a[i + pw] : 0); }
    d[i * 4 + 3] = m;
    if (m > 200) { pl += 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; pn++; }
  }
  px.putImageData(id, 0, 0);
  const prodLum = pn ? pl / pn : 128;
  // where the product really touches down: its lowest visible row, and how wide its base is there
  let bot = 0; for (let yy = ph - 1; yy >= 0 && !bot; yy--) for (let xx = 0; xx < pw; xx++) if (d[(yy * pw + xx) * 4 + 3] > 0) { bot = yy; break; }
  let bl0 = pw, br0 = 0; for (let yy = Math.max(0, bot - Math.round(ph * 0.12)); yy <= bot; yy++) for (let xx = 0; xx < pw; xx++) if (d[(yy * pw + xx) * 4 + 3] > 0) { if (xx < bl0) bl0 = xx; if (xx > br0) br0 = xx; }
  const left = (W - pw) / 2, top = foot - bot - 1;
  const cxs = left + (bl0 + br0) / 2, bw = Math.max(pw * 0.3, br0 - bl0);
  // shadows under the base: a soft wide one, then a dark tight one tucked under the product so there is no gap
  const blob = (rw: number, rh: number, cy: number, alpha: number, blur: number) => { x.save(); x.filter = `blur(${blur}px)`; x.fillStyle = `rgba(0,0,0,${alpha})`; x.beginPath(); x.ellipse(cxs, cy, rw, rh, 0, 0, Math.PI * 2); x.fill(); x.restore(); };
  blob(bw * 0.66, H * 0.03, foot - H * 0.006, 0.26, W * 0.022);
  blob(bw * 0.5, H * 0.011, foot - H * 0.006, 0.55, W * 0.006);
  if (glossy) { // a faint reflection on a glossy surface, fading out
    const rf = document.createElement("canvas"); rf.width = pw; rf.height = Math.round(ph * 0.35); const rx = rf.getContext("2d")!;
    rx.translate(0, bot + 1); rx.scale(1, -1); rx.drawImage(pc, 0, 0); rx.setTransform(1, 0, 0, 1, 0, 0);
    rx.globalCompositeOperation = "destination-in"; const rg = rx.createLinearGradient(0, 0, 0, rf.height); rg.addColorStop(0, "rgba(0,0,0,.22)"); rg.addColorStop(1, "rgba(0,0,0,0)"); rx.fillStyle = rg; rx.fillRect(0, 0, pw, rf.height);
    x.save(); x.filter = `blur(${W * 0.002}px)`; x.drawImage(rf, left, top + bot + 1); x.restore();
  }
  // the product, in the scene's light: brightness nudged toward the scene, a touch of its colour
  x.save(); x.filter = `brightness(${Math.max(0.82, Math.min(1.12, 0.75 + 0.25 * (sceneLum / Math.max(40, prodLum)))).toFixed(3)})`; x.drawImage(pc, left, top); x.restore();
  const t = document.createElement("canvas"); t.width = pw; t.height = ph; const tx = t.getContext("2d")!;
  tx.drawImage(pc, 0, 0); tx.globalCompositeOperation = "source-in"; tx.fillStyle = `rgb(${r | 0},${g | 0},${bl | 0})`; tx.fillRect(0, 0, pw, ph);
  x.save(); x.globalAlpha = 0.14; x.globalCompositeOperation = "soft-light"; x.drawImage(t, left, top); x.restore();
  // a soft shade along the base, where the product meets the surface
  const ao = document.createElement("canvas"); ao.width = pw; ao.height = ph; const ax = ao.getContext("2d")!;
  ax.drawImage(pc, 0, 0); ax.globalCompositeOperation = "source-in"; const ag = ax.createLinearGradient(0, ph * 0.82, 0, ph); ag.addColorStop(0, "rgba(0,0,0,0)"); ag.addColorStop(1, "rgba(0,0,0,.28)"); ax.fillStyle = ag; ax.fillRect(0, 0, pw, ph);
  x.drawImage(ao, left, top);
  return c.toDataURL("image/jpeg", 0.92);
}

// A swatch colour for a scene colour name ("emerald green", "blush pink"…)
const COLOR_WORDS: [RegExp, string][] = [[/burgundy|maroon|wine/, "#6b1f2e"], [/ruby|red/, "#b3242f"], [/emerald|forest/, "#1f6b4a"], [/olive/, "#7a7b3d"], [/sage/, "#a7b79a"], [/mint/, "#bfe3cf"], [/kiwi|green/, "#5e9a4a"], [/navy|midnight|deep blue/, "#1f2b55"], [/royal purple|purple/, "#5b2a7a"], [/lavender|lilac/, "#c8b6e2"], [/powder blue|baby blue|sky blue|blue/, "#a9cbe8"], [/blush|dusty rose|pastel pink|soft pink|pink|peon/, "#f0c4cc"], [/coral|watermelon|strawberry/, "#ef7666"], [/peach/, "#f6c7a8"], [/orange|marigold|mango/, "#f0962e"], [/butter|lemon|yellow/, "#f3df8a"], [/champagne|gold/, "#d9c08a"], [/camel|sand|beige|oatmeal|clay|warm/, "#d9c3a3"], [/terracotta/, "#c46a47"], [/ivory|cream|pearl|white|jasmine/, "#f6f1e6"], [/charcoal|grey|gray/, "#55575b"], [/black/, "#151515"]];
const colorOf = (c: string) => (COLOR_WORDS.find(([re]) => re.test(c.toLowerCase())) || [null, "#cccccc"])[1];
const brandWord = (hex: string) => `colour ${hex}`;

// ── types ──
type Words = Record<string, string>;
type Msg =
  | { id: string; role: "user"; text: string; img?: string; imgs?: string[] }
  | { id: string; role: "bot"; kind: "text"; text: string; tone?: "bad" | "good"; chips?: string[]; img?: string; cuts?: boolean }
  | { id: string; role: "bot"; kind: "prep"; text: string; idea: Idea; offers: string[]; done?: string } // before each ad: the offer line and whose words
  | { id: string; role: "bot"; kind: "picks"; text: string; ids: string[] } // the library layouts that suit this product, drawn with it
  | { id: string; role: "bot"; kind: "thinking"; text: string }
  | { id: string; role: "bot"; kind: "product"; text: string }
  | { id: string; role: "bot"; kind: "kit"; text: string; items: KitProduct[] }
  | { id: string; role: "bot"; kind: "logo"; text: string; logos: string[]; site: string; done?: string } // "is this your logo?"
  | { id: string; role: "bot"; kind: "picker"; text: string; stage: Stage | "all"; only?: string[] }
  | { id: string; role: "bot"; kind: "comps"; text: string; ads: CompAd[]; shown: number; loading?: boolean } // ads running now for the same kind of product, with brand and days
  | { id: string; role: "bot"; kind: "ideas"; text: string; ideas: Idea[]; loading?: boolean; found?: Omit<IdeaResearch, "ideas"> } // ad ideas for their product, to pick from
  | { id: string; role: "bot"; kind: "ad"; text: string; tplId: string; t: Words; lang: Lang; photo?: string; size?: Size; ex?: Extras }
  | { id: string; role: "bot"; kind: "images"; text: string; imgs: { src: string; label: string }[] } // AI ads from the old Studio
  | { id: string; role: "bot"; kind: "design"; text: string; img: string; aspect: Size; copy: DesignCopy; ask: string; engine: string; src?: string } // a whole ad drawn by AI
  | { id: string; role: "bot"; kind: "shot"; text: string; img: string; aspect: Size; brief: string; ask: string; engine: string; raw?: boolean; src?: string }; // a product photo; src = the photo it was resized from (no words); raw = a copy without the logo is kept (id + ":raw")
type Session = {
  id: string; title: string; at: number;
  bfonts?: { list: string[]; files: { family: string; url: string; weight: string }[] }; // the fonts their website uses
  bfont?: boolean; // draw the ads in their brand's font instead of the template's
  brand: Brand; tone: { tone: string[]; voiceLine: string }; showLogo: boolean;
  logoK?: number; // logo size (1 = normal), when they asked for it bigger or smaller
  logoAt?: LogoPos; // product photos: they asked for their logo here, so every photo in this chat gets it there
  product: Product; about: string; images: string[];
  tplId: string; words: Record<string, Words>; edited: Record<string, boolean>; lang: Lang; size: Size;
  pick?: string; // the template they came in with from the gallery: made as soon as the product is in, no suggestions
  photo: string; msgs: Msg[];
  studio?: string; // set when this chat came from the old Studio (its id there)
  mode?: Mode; // product photos, AI draws the whole ad, or a code template does
  extras?: Record<string, Extras>; // product photo / logo added on top of a format, per format
  adj?: Record<string, Adj>; // the smart layout's changes, per format
  keepBg?: boolean; // they asked for the original photo, with its background
  noGift?: boolean; // (old) they didn't want the free gift on the ad
  gift?: boolean;   // they asked for the free gift found in their photo: never added unless they do
  pics?: string[]; // more product photos for Product photo mode (other angles, or other products in the same shot)
  pinned?: boolean; // pinned to the top of the sidebar
  project?: string; // the project this chat belongs to
  price?: "show" | "off" | "none"; // put the price in the ads? asked once, before the first ad
};
type Project = { id: string; name: string; at: number };
type Mode = "photo" | "design" | "template";
type Old = { id: string; title: string; updated: number; thumb?: string };
type NewMsg = Msg extends infer M ? (M extends Msg ? Omit<M, "id"> & { id?: string } : never) : never;
type Info = { engines: string[]; labels: Record<string, string>; default: string; copy: boolean; design?: string[]; photo?: string[]; remix?: boolean };
// A template remixed by FLUX with their real product (premium look), per layout, size and product photo
// A designed layout: a message bubble, a receipt, lines, cards drawn in code (not a photo background)
const designedLayout = (sp: Spec) => !sp.bg.startsWith("photo") && (sp.L as Layer[]).filter((l) => ["box", "line", "svg", "ico", "chat", "list", "stars"].includes(l.t)).length >= 2;
type Rx = { img?: string; bg?: boolean; grid?: ObjGrid | null; busy?: boolean; note?: string; err?: string; quota?: boolean; inr?: number; tries?: number; score?: number | null };

// Neutral until we read the real brand colours (never makestatics orange)
// Is a picture's border plain white (a logo on white paper), so it can be taken off?
async function edgeIsWhite(src: string): Promise<boolean> {
  const im = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const c = document.createElement("canvas"); c.width = 64; c.height = 64; const cx = c.getContext("2d", { willReadFrequently: true })!; cx.drawImage(im, 0, 0, 64, 64);
  const d = cx.getImageData(0, 0, 64, 64).data; let n = 0, w = 0;
  for (let k = 0; k < 64; k++) for (const [x, y] of [[k, 0], [k, 63], [0, k], [63, k]]) { const i = (y * 64 + x) * 4; n++; if (d[i + 3] < 20 || (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235)) w++; }
  return w / n > 0.85;
}
// never wait forever on a picture: after ms it fails with a message (the ad then offers Try again)
const withLimit = <T,>(ms: number, p: Promise<T>) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error("it took too long, so I stopped it")), ms))]);
const START_BRAND: Brand = { name: "Your brand", primary: "#1C1C1C", second: "#E9DCC8", ink: "#141414", paper: "#F6F1EA" };
const SIZES: Size[] = ["1:1", "4:5", "9:16"];
const SCENES = ["Bathroom shelf, soft morning light", "Marble counter with fresh flowers", "Held in hand outdoors, golden hour", "Cosy bed with linen sheets", "Studio backdrop in brand colour", "Festive Diwali table with diyas"];
const KEY = "ms-history-v1";
const USE_HL = "Use headline: ";
const COPY_REF = "📋 Copy this ad's layout", AS_PRODUCT = "📦 It's my product photo", AS_BG = "🖼️ Use it as the background";
const ANGLES = ["the problem it solves, with a bold question headline", "a gift or occasion angle, warm and emotional", "the offer and urgency, price-first"];
const AS_LOGO = "🏷️ It's my logo";
const UP_LOGO = "🏷️ Upload my logo";
const PICK_SCENE = "🎬 Pick a scene";
// Sizes from their words
const PEOPLE_RE = /\b(girl|woman|women|lady|man|men|boy|model|person|people|wear(s|ing)?|worn|hands?|holding|bride)\b/i;
const SIZE_WORDS = /\b(1:1|4:5|9:16|1x1|4x5|9x16|square|portrait|story|stories|reel|reels|vertical|tall)\b/i;
function sizeFrom(t: string): Size | null {
  if (/\b(1:1|1x1|square)\b/i.test(t)) return "1:1";
  if (/\b(4:5|4x5|portrait)\b/i.test(t)) return "4:5";
  if (/\b(9:16|9x16|story|stories|reels?|vertical|tall)\b/i.test(t)) return "9:16";
  return null;
}
// The message is ONLY a size change ("make it 1:1", "square please", "convert to 9:16 ratio")
function sizeOnly(t: string): Size | null {
  const z = sizeFrom(t); if (!z) return null;
  const rest = t.toLowerCase().replace(/1:1|4:5|9:16|1x1|4x5|9x16/g, " ").replace(/[^a-z\s]/g, " ").split(/\s+/).filter((w) => w && !SIZE_ONLY.has(w));
  return rest.length ? null : z;
}
const SIZE_ONLY = new Set("make it this the image photo ad picture pic to into in a an as change convert resize turn size ratio format aspect version please pls plz can you u now same square portrait story stories reel reels vertical tall for instagram insta post feed".split(" "));
// The words around "logo" (so "top-down shot ... logo top right" reads the logo's spot, not the camera's)
const cap = (t: string) => t ? t.charAt(0).toUpperCase() + t.slice(1) : "New ad";
const near = (t: string, w: string) => { const i = t.toLowerCase().indexOf(w); return i < 0 ? t : t.slice(Math.max(0, i - 40), i + w.length + 40); };
// "keep the logo top left", "move the logo to the right", "remove the logo"
function logoIntent(t: string): { pos: LogoPos | null; remove: boolean; only: boolean; size: number | null } | null {
  if (!/\blogo\b/i.test(t)) return null;
  const keep = /\b(don'?t|do not|never|dont)\s+(remove|delete|drop|hide|lose)\b/i.test(t);
  const remove = !keep && /\b(remove|delete|without|hide|drop|no)\b[^.]{0,20}\blogo\b|\blogo\b[^.]{0,12}\b(off|out)\b/i.test(t);
  const n = near(t, "logo");
  const size = /\b(too small|tiny|bigger|larger|increase|big(ger)? logo|enlarge)\b/i.test(n) ? 1.45 : /\b(too big|too large|smaller|reduce|decrease)\b/i.test(n) ? 0.72 : null;
  // Is the message ONLY about the logo? Take away every logo/place/size word: anything left is another request
  // ("…also I want a girl to wear it" must go to the AI, not just move the logo)
  const rest = t.toLowerCase().replace(/[^a-z\s']/g, " ").split(/\s+/).filter((w) => w && !LOGO_WORDS.has(w));
  return { pos: logoPosFrom(n), remove, only: rest.length <= 1, size };
}
const LOGO_WORDS = new Set("logo logos i i've ive said told you u want wanted need my our the a an it its it's is are be should must can please pls plz and also just keep put place move make set in on at to of from into onto for with by top bottom upper lower left right centre center middle corner side up down there here same intact as uploaded exactly not dont don't do never remove delete hide hiding hidden behind covered cover covering overlap overlapping getting got being by too small tiny bigger big larger large increase smaller reduce decrease size little bit more less visible clear clearly see seen properly again now this that mannequin product photo image picture".split(" "));
// Format names that already have quotes (“We messed up” letter) don't get a second pair
const qn = (n?: string) => { const x = n || "this format"; return /^[“"‘']/.test(x) ? x : `“${x}”`; };
const GOALS = ["Christmas sale, quirky headline", "Introduce it to new people", "Show why it's better than others", "Push the discount, last few days", "✨ Surprise me", "🗂️ Show me formats", "📸 Product photos (no words)"];
// Mouse wheel scrolls sideways in the chip and format rows (their scrollbars are hidden)
const sideways = (e: { currentTarget: HTMLElement; deltaY: number; deltaX: number }) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY; };
const uid = () => Math.random().toString(36).slice(2, 10);
const shortName = (t: string) => { const s = t.split(/\s[|–—]\s/)[0].trim(); const w = s.split(/\s+/); return w.length > 7 ? w.slice(0, 7).join(" ") : s; };
const toUrl = (raw: string) => { try { return new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : "https://" + raw.trim()); } catch { return null; } };
const looksLikeLink = (s: string) => /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(s.trim());
const money = (s: string) => { const n = Number(String(s).replace(/[^\d.]/g, "")); return n > 0 ? n : null; };
const rupee = (n?: number | null) => (n ? "₹" + Math.round(n).toLocaleString("en-IN") : "");
const ago = (t: number) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "just now" : m < 60 ? m + "m ago" : m < 1440 ? Math.round(m / 60) + "h ago" : Math.round(m / 1440) + "d ago"; };
const day = (t: number) => { const d = new Date(t), n = new Date(); const diff = Math.floor((new Date(n.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 864e5); return diff <= 0 ? "Today" : diff === 1 ? "Yesterday" : diff < 7 ? "This week" : "Earlier"; };

// "Make my version" in /templates: ?t=lib-s001 (or the older ?ref=s001)
// What the copywriter may say about the product: the page's own description, rating and real review quotes, nothing else
const pageFacts = (p: PageProduct) => [p.description || "", p.rating && p.reviews ? `Rated ${p.rating}/5 by ${p.reviews.toLocaleString("en-IN")} customers on its own page.` : "", p.quotes?.length ? `REAL REVIEWS from its page: ${p.quotes.map((q) => `"${q.text}" (${q.name || "verified buyer"})`).join(" ")}` : ""].filter(Boolean).join(" ").slice(0, 1200);
const pickedId = (q: URLSearchParams) => q.get("t") || (/^[a-z]\d{2,3}$/.test(q.get("ref") || "") ? "lib-" + q.get("ref") : "");
function newSession(tplId?: string | null): Session {
  const picked = templateById(tplId);
  return {
    id: uid(), title: "New ad", at: Date.now(), brand: START_BRAND, tone: { tone: [], voiceLine: "" }, showLogo: true,
    product: { name: "", image: "", price: null, was: null }, about: "", images: [],
    tplId: picked?.id || "search-autocomplete", words: {}, edited: {}, lang: "en", size: picked?.size || "4:5", photo: "", msgs: [],
    ...(picked ? { mode: "template" as Mode, pick: picked.id } : {}), // came from a template: stay in that free layout; otherwise the usual Make flow
  };
}
// History keeps everything except big uploaded images (browser storage is small)
const slim = (s: Session): Session => ({
  ...s, photo: s.photo.startsWith("data:") ? "" : s.photo,
  product: { ...s.product, image: s.product.image.startsWith("data:") ? "" : s.product.image },
  images: s.images.filter((x) => !x.startsWith("data:")), pics: (s.pics || []).filter((x) => !x.startsWith("data:")),
  msgs: s.msgs.filter((m) => !(m.role === "bot" && m.kind === "thinking")).map((m) => (m.role === "user" && (m.img || m.imgs) ? { ...m, img: undefined, imgs: undefined } : m.role === "bot" && m.kind === "ad" && m.photo?.startsWith("data:") ? { ...m, photo: undefined } : m.role === "bot" && m.kind === "images" ? { ...m, imgs: m.imgs.filter((x) => !x.src.startsWith("data:")) } : m.role === "bot" && (m.kind === "design" || m.kind === "shot") ? { ...m, img: "" } : m)),
});

export default function ChatMaker() {
  const q = useSearchParams();
  const rootRef = useRef<HTMLDivElement>(null);
  const [remixes, setRemixes] = useState<Record<string, Rx>>({});
  const rxStarted = useRef(new Set<string>());
  const [premium, setPremium] = useState(true); // the premium look (FLUX remix) where the layout suits it
  // FLUX is the only look: no pasted cut-outs (the old "ms-premium" switch is ignored)
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const kitLogos = useRef<string[]>([]); // the logos found on their site, offered again on "Change logo"
  const pendingEdit = useRef(""); // words to apply to the ad right after the logo went on
  const kindRef = useRef<string | null>(null); // the product's kind, for templates
  const suggestRun = useRef(0); // which product the live-ads check belongs to
  const refPick = useRef(false); // "Upload an ad you like": the next upload is a reference ad, its layout copied for their product
  const logoRef = useRef<HTMLInputElement>(null); // "upload the right logo"
  const [scenesOpen, setScenesOpen] = useState(false);
  const [sceneCol, setSceneCol] = useState<Record<string, string>>({}); // the colour they picked per scene (velvet, silk…)
  const [sceneMix, setSceneMix] = useState(false); // two picked scenes made as ONE photo
  const [sceneWay, setSceneWay] = useState<"place" | "full">(() => { try { return localStorage.getItem("ms-scene-way2") === "place" ? "place" : "full"; } catch { return "full"; } });
  const [scenePick, setScenePick] = useState<string[]>([]);
  const [sceneGroup, setSceneGroup] = useState("");
  const [sceneSoft, setSceneSoft] = useState<boolean>(() => { try { return localStorage.getItem("ms-scene-soft2") === "1"; } catch { return false; } });
  const logoAsked = useRef(false);
  const named = useRef<Record<string, boolean>>({}); // chats we've already asked a name for
  const threadRef = useRef<HTMLDivElement>(null);

  const [s, setS] = useState<Session>(() => newSession(pickedId(q)));
  const [history, setHistory] = useState<Session[]>([]);
  const [old, setOld] = useState<Old[]>([]); // chats from the old Studio
  const [info, setInfo] = useState<Info | null>(null);
  const fluxOn = (info?.photo || []).includes("cloudflare"); // FLUX is set up: every photo and scene goes through it, nothing is pasted
  const [engine, setEngine] = useState("");
  const [dEngine, setDEngine] = useState(""); // engine for whole AI ads
  const [pEngine, setPEngine] = useState(""); // engine for product photos
  const [me, setMe] = useState<{ email: string; phone?: string; name: string; picture: string } | null>(null); // who is signed in
  const [dEdit, setDEdit] = useState<DesignCopy | null>(null);
  const upload = useRef(""); // an image the person attached after the first ad // words being edited on the latest AI ad
  const [input, setInput] = useState("");
  const [dropOn, setDropOn] = useState(false); // a photo is being dragged over the box
  const pendingShot = useRef("");
  // 🎤 Say it instead of typing (the browser's own speech recognition: Chrome, Edge, Safari; English + Hinglish)
  const [voiceOk, setVoiceOk] = useState(false);
  const [listening, setListening] = useState(false);
  const rec = useRef<{ stop: () => void } | null>(null);
  useEffect(() => { const w = window as unknown as Record<string, unknown>; setVoiceOk(!!(w.SpeechRecognition || w.webkitSpeechRecognition)); }, []);
  const wantRec = useRef(false), heard = useRef(""), said0 = useRef("");
  function stopVoice() { wantRec.current = false; rec.current?.stop(); setListening(false); }
  function toggleVoice() {
    if (listening) { stopVoice(); return; }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any; const R = w.SpeechRecognition || w.webkitSpeechRecognition; if (!R) return;
    wantRec.current = true; heard.current = ""; said0.current = input ? input.replace(/\s*$/, " ") : "";
    setListening(true);
    const run = () => {
      const r = new R(); r.lang = "en-IN"; r.interimResults = true; r.continuous = !/Android/i.test(navigator.userAgent); // Android Chrome repeats words in continuous mode r.maxAlternatives = 1;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      r.onresult = (e: any) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript;
          if (e.results[i].isFinal) { const tt = t.trim(); if (tt && !heard.current.toLowerCase().endsWith(tt.toLowerCase())) heard.current += (heard.current ? " " : "") + tt; }
          else interim += t;
        }
        setInput((said0.current + heard.current + (interim ? (heard.current ? " " : "") + interim : "")).replace(/\s+/g, " ").trimStart());
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      r.onerror = (e: any) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          wantRec.current = false; setListening(false);
          say({ role: "bot", kind: "text", tone: "bad", text: "Your browser blocked the microphone. Allow it in the address bar (🔒 → Microphone), then tap 🎤 again." });
        } // "no-speech", "network", "aborted": just carry on, onend restarts it
      };
      // the browser ends a session after a pause or about a minute: start a new one until they tap stop
      r.onend = () => { if (wantRec.current) setTimeout(() => { if (wantRec.current) { try { run(); } catch { setListening(false); } } }, 120); else { setListening(false); rec.current = null; } };
      rec.current = r;
      try { r.start(); } catch { /* already starting */ }
    };
    run();
  }
  // paste a photo from anywhere on the page (Ctrl+V / ⌘V, or long-press → Paste on a phone)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = [...(e.clipboardData?.files || [])].filter((f) => /^image\//.test(f.type));
      if (!files.length) return;
      e.preventDefault(); addFilesRef.current(files);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);
  const addFilesRef = useRef<(f: File[]) => void>(() => {});
  const [att, setAtt] = useState<string[]>([]); // photos waiting in the box: they go with the next message
  const [busy, setBusy] = useState<"" | "link" | "copy" | "photo" | "export" | "design" | "view" | "fit">("");
  const [panel, setPanel] = useState<"" | "words" | "photo">(""); // what's open under the live ad
  const [side, setSide] = useState(false);        // history drawer on phones
  const [ukey, setUkey] = useState("");            // this account's history key: every account has its own history
  const [projects, setProjects] = useState<Project[]>([]);
  const [collapsed, setCollapsed] = useState(false); // sidebar folded to icons
  const [view, setView] = useState<"chat" | "library" | "projects" | string>("chat"); // "project:<id>" opens one project
  const [search, setSearch] = useState<string | null>(null); // the search box (null = closed)
  const [pop, setPop] = useState<string>("");     // which small menu is open: "acct" | "model" | "mode" | "row:<id>"
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [note, setNote] = useState("");          // a small "Copied" toast
  type Pic = { id: string; src: string; caption: string; kind: "design" | "shot"; chat?: string };
  const [waitZ, setWaitZ] = useState<Size | null>(null); // the size of the image being made (for the placeholder)
  const gameScore = useRef(0);
  const [sizeAsk, setSizeAsk] = useState<{ id: string; z: Size } | null>(null); // AI ad size change: extend or redesign
  const [viewer, setViewer] = useState<{ list: Pic[]; i: number } | null>(null); // full-screen image, like ChatGPT
  const [tw, setTw] = useState(640); // chat column width, for sizing the live ad
  const [scene, setScene] = useState(SCENES[0]);
  const photos = useRef<string[]>([]);
  const chosen = useRef(templateById(pickedId(q))?.id || ""); // the format or library static they picked in the gallery
  const pendingMake = useRef<{ tp: Template; lang?: Lang } | null>(null); // the picked layout waits for their OK on the photo and logo
  const needName = useRef(false); // uploaded a photo for a chosen format: ask its name before writing
  const mixing = useRef(false);   // the next format they pick is mixed into the current one
  const facts = useRef<Record<string, Facts>>({}); // what each product photo shows (free vision read), so it's read once
  const wantLogo = useRef(false); // asked for their logo but we have none: the next upload is probably it
  const [, force] = useState(0);
  const ctaCache = useRef(new Map<string, number>());
  const fitCache = useRef(new Map<string, Extras>()); // where the product photo fits, per size
  const [fix, setFix] = useState<{ swaps: Swap[]; id?: string } | null>(null); // free text change on an AI-drawn ad
  const [cuts, setCuts] = useState<Record<string, string>>({});
  const fineCut = useRef(new Set<string>()); // photos cut with the free in-browser model (templates only)
  const [gifts, setGifts] = useState<Record<string, string>>({}); // a free gift cut out of the same photo
  const [logos, setLogos] = useState<Record<string, string>>({}); // logos with their background taken off ("" = keep as is)
  const [cutAr, setCutAr] = useState<Record<string, number>>({}); // width ÷ height of each cut-out // product photo → the same photo with its plain background removed

  const up = useCallback((p: Partial<Session> | ((x: Session) => Partial<Session>)) => setS((x) => ({ ...x, ...(typeof p === "function" ? p(x) : p), at: Date.now() })), []);
  // ── the price: only in the ads if they said so ──
  const priceRef = useRef<Session["price"]>(undefined);
  useEffect(() => { priceRef.current = s.price; }, [s.price]);
  const withPrice = (p: Product, pick = priceRef.current): Product => (pick === "none" ? { ...p, price: null, was: null } : pick === "show" ? { ...p, was: null } : p);
  const pendingIdea = useRef<Idea | string | null>(null); // what to make once they've answered the price question
  const say = useCallback((m: NewMsg) => { const id = m.id || uid(); setS((x) => ({ ...x, msgs: [...x.msgs.filter((y) => y.id !== id), { ...m, id } as Msg] })); return id; }, []);
  const setThinking = (id: string, text: string) => setS((x) => ({ ...x, msgs: x.msgs.map((y) => (y.id === id && y.role === "bot" && y.kind === "thinking" ? { ...y, text } : y)) }));
  const unsay = useCallback((id: string) => setS((x) => ({ ...x, msgs: x.msgs.filter((m) => m.id !== id) })), []);

  // ── load history + engines; ?site= links ──
  useEffect(() => {
    try { const th = localStorage.getItem("ms-theme"); if (th === "dark" || th === "light") setTheme(th); if (localStorage.getItem("ms-side") === "1") setCollapsed(true); } catch { /* storage off */ }
    listStudio().then(setOld);
    fetch("/api/auth/me").then((r) => r.json()).then((j) => setMe(j.user || null)).catch(() => {});
    fetch("/api/engines").then((r) => r.json()).then((j: Info) => {
      setInfo(j);
      let saved = ""; try { saved = localStorage.getItem("ms-engine") || ""; } catch { /* ignore */ }
      setEngine(j.engines.includes(saved) ? saved : j.default || j.engines[0] || "");
      const dl = j.design || ["puter-openai", "puter-gemini"];
      let ds = ""; try { ds = localStorage.getItem("ms-design-engine") || ""; } catch { /* ignore */ }
      setDEngine(dl.includes(ds) ? ds : dl.find((e) => !e.startsWith("puter")) || "puter-openai"); // paid key first, then the free photo engine
      const pl = j.photo || ["puter-gemini", "puter-openai"];
      let ps = ""; try { ps = localStorage.getItem("ms-photo-engine2") || ""; } catch { /* ignore */ }
      setPEngine(pl.includes(ps) ? ps : pl[0]); // best first: FLUX on Cloudflare, then your paid key, then free Puter
    }).catch(() => setInfo({ engines: [], labels: {}, default: "", copy: false }));
  }, []);
  useEffect(() => {
    if (!me) return;
    const k = KEY + ":" + (me.email || me.phone || "me").toLowerCase();
    let mine: Session[] = []; try { mine = JSON.parse(localStorage.getItem(k) || "[]"); } catch { /* empty */ }
    try {
      const legacy = localStorage.getItem(KEY); // saved before history was per account
      if (legacy) { const have = new Set(mine.map((x) => x.id)); mine = [...mine, ...(JSON.parse(legacy) as Session[]).filter((x) => x?.id && !have.has(x.id))].sort((a, b) => b.at - a.at); localStorage.setItem(k, JSON.stringify(mine)); localStorage.removeItem(KEY); }
    } catch { /* ignore */ }
    let pr: Project[] = []; try { pr = JSON.parse(localStorage.getItem(k + ":projects") || "[]"); } catch { /* empty */ }
    setHistory(mine); setProjects(pr); setUkey(k);
  }, [me]);
  useEffect(() => { const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest("[data-pop]")) setPop(""); }; window.addEventListener("mousedown", close); return () => window.removeEventListener("mousedown", close); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(""); } if (e.key === "Escape") { setSearch(null); setPop(""); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  useEffect(() => {
    if (!viewer) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setViewer(null); if (e.key === "ArrowRight") setViewer((v) => v && { ...v, i: Math.min(v.list.length - 1, v.i + 1) }); if (e.key === "ArrowLeft") setViewer((v) => v && { ...v, i: Math.max(0, v.i - 1) }); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [viewer]);
  const wasBusy = useRef("");
  useEffect(() => {
    if (!busy && (wasBusy.current === "photo" || wasBusy.current === "design")) { setWaitZ(null); if (gameScore.current > 0) flash(`You caught ${gameScore.current} carrots 🥕`); gameScore.current = 0; }
    wasBusy.current = busy;
  }, [busy]); // eslint-disable-line react-hooks/exhaustive-deps
  const auto = useRef(false);
  const refAd = useRef(""); // a static picked in /templates ("Make my version"): its layout is copied once the product is in
  useEffect(() => {
    if (auto.current) return; auto.current = true;
    const site = q.get("site") || q.get("url");
    if (site) send(site);
    else if (chosen.current) { const tp = templateById(chosen.current); say({ role: "bot", kind: "text", img: tp?.thumb, text: `You picked **${qn(tp?.name)}**. Upload your product image or paste its link to start.` }); }
    // From the free hook generator: keep their hook ready in the box
    const hook = (q.get("hook") || "").slice(0, 200);
    if (hook) { setInput(`Use this hook: “${hook}”`); say({ role: "bot", kind: "text", text: `Nice hook. Paste your product link first, then send the hook and I'll build ads around it.` }); }
  }); // eslint-disable-line react-hooks/exhaustive-deps

  // ── autosave the session into history (only once it has something in it) ──
  useEffect(() => {
    if (!s.msgs.length || !ukey) return;
    const tm = setTimeout(() => {
      if (s.product.image.startsWith("data:")) putImage("p:" + s.id, s.product.image);
      (s.pics || []).forEach((x, i) => { if (x.startsWith("data:")) putImage(`p:${s.id}:${i}`, x); });
      setHistory((h) => {
        const old = h.find((x) => x.id === s.id);
        const next = [{ ...slim(s), pinned: old?.pinned ?? s.pinned, project: old?.project ?? s.project, title: old && old.title !== s.title && old.title !== "New ad" ? old.title : s.title }, ...h.filter((x) => x.id !== s.id)].slice(0, 60);
        try { localStorage.setItem(ukey, JSON.stringify(next)); } catch { try { localStorage.setItem(ukey, JSON.stringify(next.slice(0, 15))); } catch { /* full */ } }
        return next;
      });
    }, 600);
    return () => clearTimeout(tm);
  }, [s, ukey]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [s.msgs.length]);
  const [W, H] = DIMS[s.size];
  useEffect(() => {
    const el = threadRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setTw(el.getBoundingClientRect().width));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  // The live ad: as wide as fits the chat, but never taller than ~62% of the screen
  const [vh, setVh] = useState(900);
  useEffect(() => { const f = () => setVh(window.innerHeight); f(); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  const liveW = Math.round(Math.max(220, Math.min(tw - 40, 520, (vh * 0.56) * (W / H))));

  // ── what gets drawn ──
  const tpl = templateById(s.tplId) || templates[0];
  const wordsFor = (x: Template, ss = s) => ss.words[x.id] || keepReviewsReal(x, fillWords(x, ss.lang, ss.product, ss.brand), ss.about); // example comments never read as real ones
  const t = wordsFor(tpl);
  // Product photos on a plain studio background are cut out in the browser (no AI), so they sit right on the ad
  useEffect(() => {
    const tplMode = (s.mode || "design") === "template";
    const src = s.product.image; if (!src || (cuts[src] && (!tplMode || fineCut.current.has(src)))) return;
    let live = true;
    // Free in-browser cut-out (any background, listing banners too); the old plain-background method if the model can't load
    const old = () => cutout(proxied(src)).then((c) => (c ? { product: c, banner: false, gift: undefined as string | undefined } : null));
    (tplMode ? cutProduct(proxied(src)).then(async (r) => { if (r) fineCut.current.add(src); return r || (await old()); }) : old()).then((r) => {
      if (!r || !live) return;
      const im = new Image(); im.onload = () => setCutAr((x) => ({ ...x, [src]: im.naturalWidth / Math.max(1, im.naturalHeight) })); im.src = r.product;
      setCuts((x) => ({ ...x, [src]: r.product })); if (r.gift) setGifts((x) => ({ ...x, [src]: r.gift! }));
    });
    return () => { live = false; };
  }, [s.product.image, s.mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const cutSrc = !s.keepBg ? cuts[s.product.image] : "";
  const giftSrc = !s.keepBg && s.gift ? gifts[s.product.image] : ""; // a free gift only when they add it
  // Logos with a plain background (white box, coloured tile) get it taken off, free, so they sit on any ad
  useEffect(() => {
    const src = s.brand.logo; if (!src || logos[src] !== undefined) return;
    cleanLogo(proxied(src)).then((c) => setLogos((x) => ({ ...x, [src]: c || "" }))).catch(() => setLogos((x) => ({ ...x, [src]: "" })));
  }, [s.brand.logo]); // eslint-disable-line react-hooks/exhaustive-deps
  const base = useMemo(() => ({
    brand: { ...s.brand, logo: s.showLogo && s.brand.logo ? logos[s.brand.logo] || proxied(s.brand.logo) : undefined },
    product: cutSrc ? { ...withPrice(s.product, s.price), image: cutSrc, cut: true, ...(cutAr[s.product.image] ? { ar: cutAr[s.product.image] } : {}), ...(giftSrc ? { gift: giftSrc } : {}) } : { ...withPrice(s.product, s.price), image: proxied(s.product.image) },
    photo: s.photo ? proxied(s.photo) : undefined,
  }), [s.brand, s.showLogo, s.product, s.photo, cutSrc, giftSrc, logos, s.price, cutAr]); // eslint-disable-line react-hooks/exhaustive-deps
  // every render of a format carries its smart layout changes, if it has them
  const rxKey = (id: string, z: Size) => `${id}|${z}|${s.product.image}`;
  const rxOf = (id: string, z: Size): Rx | undefined => (premium ? remixes[rxKey(id, z)] : undefined);
  // Their brand's font, loaded from their own site (the exact file), else from Google Fonts by name; "" = none found
  const [brandFont, setBrandFont] = useState("");
  useEffect(() => {
    const list = s.bfonts?.list || [], files = s.bfonts?.files || [];
    let live = true; setBrandFont("");
    if (!list.length || typeof document === "undefined") return;
    (async () => {
      let st = document.getElementById("ms-bfont") as HTMLStyleElement | null;
      if (!st) { st = document.createElement("style"); st.id = "ms-bfont"; document.head.appendChild(st); }
      for (const name of list) {
        const mine = files.filter((f) => f.family === name);
        const face = mine.map((f) => `@font-face{font-family:"${name.replace(/"/g, "")}";src:url("${f.url.replace(/"/g, "")}");font-weight:${f.weight};font-display:swap}`).join("");
        st.textContent = face;
        let ok: boolean = mine.length ? await Promise.race([document.fonts.load(`700 40px "${name}"`).then((f) => f.length > 0).catch(() => false), new Promise<boolean>((r) => setTimeout(() => r(false), 5000))]) : false;
        const fileOk = ok;
        if (!ok) { st.textContent = ""; // not on their site as a file, or their site won't share it: the same font from Google Fonts by name
          const id = "ms-bfont-g-" + name.replace(/\W+/g, "");
          if (!document.getElementById(id)) { const l = document.createElement("link"); l.id = id; l.rel = "stylesheet"; l.crossOrigin = "anonymous"; l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name)}:wght@400;600;700;800&display=swap`; document.head.appendChild(l); await new Promise((r) => { l.onload = r; l.onerror = r; setTimeout(r, 4000); }); }
        }
        if (!ok) ok = await Promise.race([document.fonts.load(`700 40px "${name}"`).then((f) => f.length > 0).catch(() => false), new Promise<boolean>((r) => setTimeout(() => r(false), 5000))]);
        if (!live) return;
        if (ok) { st.textContent = (fileOk ? face : "") + `.ms.bfont,.ms.bfont *:not(.fh):not(.fm){font-family:"${name.replace(/"/g, "")}",Inter,system-ui,sans-serif!important}`; fontCss.current = null; setBrandFont(name); return; }
      }
    })();
    return () => { live = false; };
  }, [s.bfonts]); // eslint-disable-line react-hooks/exhaustive-deps
  const renderAd = (x: Template, d: AdData, z: Size) => {
    const r0 = !d.bare && !d.remix ? rxOf(x.id, z) : undefined, rx = r0?.img;
    const out = renderAdRaw(x, { ...(d.adj ? d : { ...d, adj: s.adj?.[x.id] }), ...(rx ? { remix: rx, remixBg: !!r0?.bg } : {}) }, z);
    return s.bfont && brandFont ? out.replace(/class="ms\b/, 'class="ms bfont') : out;
  };
  const zoom = s.extras?.[tpl.id]?.scale;
  const data: AdData = { ...base, product: zoom ? { ...base.product, scale: zoom } : base.product, t, lang: s.lang };
  const ex = s.extras?.[tpl.id];
  const html = useMemo(() => { const raw = renderAd(tpl, data, s.size); return addExtras(raw, data, s.size, fitEx(raw, s.size, ex)); }, [tpl, base, t, s.lang, s.size, ex, s.adj, remixes, premium]); // eslint-disable-line react-hooks/exhaustive-deps // eslint-disable-line react-hooks/exhaustive-deps
  const hasProduct = !!(s.product.image || s.product.name);

  // ── actions ──
  function applyKit(k: BrandKit, cur: Brand): Brand {
    const c = k.colors || [];
    const bright = c.slice(0, Math.max(0, c.length - 2));
    return { name: k.name || cur.name, logo: k.logo || undefined, site: k.site, primary: bright[0] || START_BRAND.primary, second: bright[1] || bright[0] || START_BRAND.second, ink: c.length >= 2 ? c[c.length - 2] : START_BRAND.ink, paper: c.length >= 1 ? c[c.length - 1] : START_BRAND.paper };
  }
  function setProduct(np: Product, extra: Partial<Session> = {}) {
    up((x) => ({ product: np, title: np.name || x.title, words: Object.fromEntries(Object.entries(x.words).filter(([id]) => x.edited[id])), ...extra }));
  }
  async function readLink(raw: string) {
    const u = toUrl(raw);
    if (!u) { say({ role: "bot", kind: "text", tone: "bad", text: "That link doesn't look right. Try something like yourbrand.in/products/name" }); return; }
    setBusy("link");
    const th = say({ role: "bot", kind: "thinking", text: `Reading ${u.hostname.replace(/^www\./, "")}…` });
    const isPage = u.pathname.replace(/\/+$/, "").length > 0;
    const [kit, prod] = await Promise.all([
      fetch("/api/brand?site=" + encodeURIComponent(u.origin)).then((r) => (r.ok ? r.json() : null)).catch(() => null) as Promise<BrandKit | null>,
      isPage ? fetch("/api/product?url=" + encodeURIComponent(u.toString())).then(async (r) => ({ ok: r.ok, j: await r.json() })).catch(() => null) : Promise.resolve(null),
    ]);
    unsay(th);
    const saved = kit ? savedLogo(kit.site) : "";
    if (kit) kitLogos.current = (kit.logos?.length ? kit.logos : kit.logo ? [kit.logo] : []).slice(0, 4);
    // a link from another site is another brand: start from that site, never the last brand used
    const host = u.hostname.replace(/^www\./, ""), same = (s.brand.site || "").replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "") === host;
    const base: Brand = same ? s.brand : { ...START_BRAND, site: host, name: host.split(".")[0].replace(/^./, (c) => c.toUpperCase()) };
    const brand = kit ? { ...applyKit(kit, base), ...(saved ? { logo: saved } : {}) } : base;
    if (kit) up({ showLogo: true, bfonts: { list: kit.fonts || [], files: kit.fontFiles || [] }, brand, tone: { tone: kit.tone || [], voiceLine: kit.voiceLine || "" }, ...(kit.hinglish ? { lang: "hl" as Lang } : {}) });
    else if (!same) { kitLogos.current = []; up({ brand }); }
    if (prod?.ok) {
      const p = prod.j as PageProduct;
      const nb = p.brand && (brand.name === START_BRAND.name || (!same && !kit?.name)) ? { ...brand, name: p.brand } : brand;
      const np = { name: shortName(p.title), image: p.images[0] || "", price: p.price, was: p.was };
      const facts = pageFacts(p);
      // the main photo is the clearest whole shot of the product (not a listing graphic with words). Chosen BEFORE
      // the product is set, so the photo never changes under an ad that's already being made (that restarted it)
      let imgs = p.images;
      if (info?.remix && p.images.length > 1) {
        const th2 = say({ role: "bot", kind: "thinking", text: "Picking your clearest product photo…" });
        const d = await Promise.race([bestPhoto(p.images, np.name || "the product").catch(() => ""), new Promise<string>((r) => setTimeout(() => r(""), 9000))]);
        unsay(th2);
        if (d && d !== np.image) { np.image = d; imgs = [d, ...p.images.filter((y) => y !== d)]; }
      }
      setProduct(np, { images: imgs, about: facts, brand: nb });
      say({ role: "bot", kind: "product", text: `Got it: **${shortName(p.title)}**${p.price ? `, ${rupee(p.price)}` : ""}.` });
      if (kit && !saved) askLogo(kit);
      afterProduct(np, nb, facts, kit?.hinglish ? "hl" : undefined);
    } else if (kit?.products?.length) {
      if (!saved) askLogo(kit);
      say({ role: "bot", kind: "kit", items: kit.products.slice(0, 12), text: `${isPage && prod ? (prod.j?.error || "I couldn't read that page.") + " " : ""}Here's what I found on ${kit.name || u.hostname}. Which one is this ad for?` });
    } else {
      say({ role: "bot", kind: "text", tone: kit ? undefined : "bad", text: (prod?.j?.error as string) || (kit ? "I got your brand colours, but no products. Tap 📎 to upload a product photo." : "I couldn't read that site. Tap 📎 to upload your product photo instead.") });
    }
    setBusy("");
  }
  // ── a name for the chat, like ChatGPT: from their first message (free AI), product name or their words as a fallback ──
  useEffect(() => {
    if (s.title !== "New ad" || named.current[s.id]) return;
    const first = s.msgs.find((m) => m.role === "user" && "text" in m && m.text && !/^(here'?s|here are)\b/i.test(m.text)) as { text: string } | undefined;
    if (!first) return;
    named.current[s.id] = true;
    const id = s.id, local = (s.product.name || first.text.replace(/https?:\/\/\S+/g, "").split(/[.,!?\n]/)[0]).trim().split(/\s+/).slice(0, 6).join(" ");
    const set = (t: string) => setS((x) => (x.id !== id || x.title !== "New ad" ? x : { ...x, title: t }));
    fetch("/api/title", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: first.text, product: s.product.name }) })
      .then((r) => r.json()).then((j) => set(j.title || cap(local))).catch(() => set(cap(local)));
  }, [s.id, s.title, s.msgs, s.product.name]);

  // ── the brand's logo: confirmed once, then kept for that site on this account ──
  function logoMap(): Record<string, string> { try { return JSON.parse(localStorage.getItem(ukey + ":logos") || "{}"); } catch { return {}; } }
  function savedLogo(site?: string) { return site ? logoMap()[site.replace(/^www\./, "")] || "" : ""; }
  function keepLogo(site: string | undefined, logo: string) {
    if (!site || !ukey) return;
    const m = logoMap(); m[site.replace(/^www\./, "")] = logo;
    try { localStorage.setItem(ukey + ":logos", JSON.stringify(m)); } catch { /* full: still used for this chat */ }
  }
  function askLogo(kit: BrandKit) {
    logoAsked.current = true;
    const logos = (kit.logos?.length ? kit.logos : kit.logo ? [kit.logo] : []).slice(0, 3);
    say({ role: "bot", kind: "logo", site: kit.site, logos, text: logos.length ? `Is this your logo? I'll paste the real file on your ads (AI can't draw logos right).` : `I couldn't find your logo on ${kit.site}. Upload it once and I'll put the real file on every ad.` });
  }
  function pickLogo(m: Extract<Msg, { kind: "logo" }>, logo: string) {
    up((x) => ({ brand: { ...x.brand, logo }, showLogo: true, msgs: x.msgs.map((y) => (y.id === m.id ? { ...m, done: logo } : y)) }));
    keepLogo(m.site || s.brand.site, logo);
  }
  function noLogo(m: Extract<Msg, { kind: "logo" }>) {
    up((x) => ({ showLogo: false, msgs: x.msgs.map((y) => (y.id === m.id ? { ...m, done: "none" } : y)) }));
  }
  async function logoFile(f: File) {
    const d = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(f); });
    let logo = d;
    if (!/svg/.test(f.type)) { // keep it small, keep the see-through background
      const im = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = d; });
      const k = Math.min(1, 800 / Math.max(im.naturalWidth, im.naturalHeight));
      const cv = document.createElement("canvas"); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
      cv.getContext("2d")!.drawImage(im, 0, 0, cv.width, cv.height); logo = await cutFlatBg(cv.toDataURL("image/png"));
    }
    up((x) => ({ brand: { ...x.brand, logo }, showLogo: true, msgs: x.msgs.map((y) => (y.role === "bot" && y.kind === "logo" && !y.done ? { ...y, done: logo } : y)) }));
    keepLogo(s.brand.site, logo); wantLogo.current = false;
    say({ role: "bot", kind: "text", tone: "good", text: `Got your logo. It goes on every new ad${s.brand.site ? ` for ${s.brand.site}` : ""}, exactly as you uploaded it.` });
  }
  function pickKit(kp: KitProduct) {
    say({ role: "user", text: shortName(kp.title) });
    const np = { name: shortName(kp.title), image: kp.image, price: kp.price, was: kp.was };
    setProduct(np, { images: [kp.image] });
    if (kp.url) fetch("/api/product?url=" + encodeURIComponent(kp.url)).then((r) => (r.ok ? r.json() : null)).then((p: PageProduct | null) => { if (p?.images?.length) up({ images: p.images, about: p.description || "" }); }).catch(() => null);
    say({ role: "bot", kind: "product", text: `Nice. **${shortName(kp.title)}** it is.` });
    afterProduct(np, s.brand, "");
  }
  function pickTemplate(id: string, echo = true) {
    const x = templateById(id); if (!x) return;
    if (x.size && x.size !== s.size) up({ size: x.size }); // a library static keeps its own shape
    if (mode !== "template") up({ mode: "template" });
    if (mixing.current && x.id !== tpl.id) { // keep this layout, borrow the other format's angle
      mixing.current = false;
      say({ role: "user", text: `Mix in ${qn(x.name)}` });
      writeCopy(`Keep this exact layout, but mix in the angle of the ${qn(x.name)} format: ${x.why}`, s.lang, { tpl });
      return;
    }
    mixing.current = false;
    if (echo) say({ role: "user", text: `Let's try ${qn(x.name)}` });
    up({ tplId: id });
    // The template's example words are about a sample product: rewrite them for theirs
    if ((s.product.name || s.product.image) && !s.edited[id] && info?.copy) { writeCopy("", s.lang, { tpl: x }); return; }
    const ss = { ...s, tplId: id };
    say({ role: "bot", kind: "ad", tplId: id, t: wordsFor(x, ss), lang: s.lang, photo: s.photo || undefined, text: x.tip ? `Here it is. Quick note: ${x.tip}` : `Here it is. ${x.why}` });
  }
  // Smart layout: a free vision model looks at this ad with their product in it and fits the layout to the product
  // (the product's size and place, words that clash moved, resized, recoloured or hidden). ₹0: free Gemini or
  // Cloudflare vision, never the paid image keys. The code then draws it sharp. Runs once per format and product.
  const fitTried = useRef<Set<string>>(new Set());
  async function smartFit(asked = false) {
    const x = tpl; const sp = x.spec;
    if (!sp || !s.product.image) { if (asked) say({ role: "bot", kind: "text", text: "Smart fit works on the coded layouts, with your product photo in." }); return; }
    const key = x.id + "|" + s.product.image + "|" + s.size;
    if (!asked && fitTried.current.has(key)) return;
    fitTried.current.add(key);
    setBusy("fit");
    const th = asked ? say({ role: "bot", kind: "thinking", text: "Fitting this layout to your product…" }) : "";
    try {
      const big = await exportSize(s.size);
      const im = await new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = big; });
      const c = document.createElement("canvas"); const k = 640 / im.naturalWidth; c.width = 640; c.height = Math.round(im.naturalHeight * k); c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
      const layers = sp.L.map((l, i) => ({ i, kind: l.t === "pro" ? "product" : l.t === "txt" ? "words" : l.t, box: l.b, text: l.k ? (t[l.k] ?? sp.w[l.k] ?? "") : undefined, color: l.c })).filter((l) => l.kind !== "svg" && l.kind !== "line");
      const r = await fetch("/api/layout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: c.toDataURL("image/jpeg", 0.85), layers, name: s.product.name || "the product" }) });
      const j = await r.json().catch(() => ({}));
      if (th) unsay(th);
      if (!r.ok || !j.adj) { if (asked) say({ role: "bot", kind: "text", text: r.status === 501 ? "Smart fit needs the free Gemini key (GEMINI_API_KEY) or Cloudflare's free vision set in Vercel." : "Smart fit didn't answer this time. The layout is already fitted to your product's shape." }); setBusy(""); return; }
      up({ adj: { ...(s.adj || {}), [x.id]: j.adj } });
      track("smart_fit", { tpl: x.id, asked });
      const notes: string[] = j.notes || [];
      if (asked) say({ role: "bot", kind: "text", text: notes.length ? "Fitted the layout to your product." : "The layout already fits your product.", chips: notes.length ? ["Undo smart fit"] : undefined }); // by itself: quietly
    } catch { if (th) unsay(th); }
    setBusy("");
  }
  function undoFit() { const a = { ...(s.adj || {}) }; delete a[tpl.id]; up({ adj: a }); say({ role: "bot", kind: "text", text: "Back to the layout as designed, fitted only to your product's shape." }); }
  // Writes the words with AI. `o` lets callers pass fresh values that aren't in state yet (right after a fetch).
  async function writeCopy(idea = "", lang: Lang = s.lang, o: { tpl?: Template; product?: Product; brand?: Brand; about?: string; first?: boolean; name?: string } = {}) {
    const firstLine = (tp: Template) => `Your ${qn(o.name || tp.name)}.`; // an idea's own name ("Dark room → galaxy") over the layout's
    const tp = o.tpl || tpl, pr = withPrice(o.product || s.product), br = o.brand || s.brand, ab = o.about ?? s.about;
    if (!(pr.image || pr.name)) { say({ role: "bot", kind: "text", text: "First tell me which product: paste its link, or tap 📎 to upload a photo." }); return; }
    const cur = s.words[tp.id] && !o.product ? s.words[tp.id] : fillWords(tp, lang, pr, br);
    setBusy("copy");
    const th = say({ role: "bot", kind: "thinking", text: o.first ? `Writing your first ad as a ${qn(tp.name)}…` : idea ? `Rewriting it: “${idea}”…` : "Writing it for your product…" });
    const payload = { template: tp.id, product: { name: pr.name || "our product", price: pr.price, was: pr.was, about: ab }, brand: { name: br.name, site: br.site, ...s.tone }, lang, current: cur, idea };
    try {
      let out: Words | null = null;
      if (info?.copy) {
        const r = await fetch("/api/fill", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        const j = await r.json(); if (!r.ok) throw new Error(j.error || "Couldn't write this time.");
        out = j.t;
      } else if (o.first) out = null; // no server copywriter: keep the example words, never pop up a sign-in by surprise
      else out = await puterJson(fillPrompt(tp, { product: payload.product, brand: payload.brand, lang, current: cur, idea }));
      unsay(th);
      if (!out) {
        if (o.first) { say({ role: "bot", kind: "ad", tplId: tp.id, t: cur, lang, text: firstLine(tp) }); setBusy(""); return; }
        throw new Error("Couldn't write this time. Try again.");
      }
      const nt = keepReviewsReal(tp, fillSlots(Object.fromEntries(tp.fields.map((f) => [f.key, String(String(out![f.key] ?? "").trim() ? out![f.key] : cur[f.key] ?? "")])), pr, br), ab);
      up((x) => ({ tplId: tp.id, words: { ...x.words, [tp.id]: nt }, edited: { ...x.edited, [tp.id]: true } }));
      const brackets = /\[/.test(Object.values(nt).join(" "));
      say({ role: "bot", kind: "ad", tplId: tp.id, t: nt, lang, photo: s.photo || undefined, text: o.first ? firstLine(tp) + (brackets ? " Fill anything in [brackets] with your real details." : "") : brackets ? "Written for your product. Replace anything in [brackets] with your real details with ✏️ Edit words." : "Written for your product. Edit any line with ✏️ Edit words, or just tell me what to change." });
    } catch (e) {
      unsay(th);
      if (o.first) say({ role: "bot", kind: "ad", tplId: tp.id, t: cur, lang, text: firstLine(tp) });
      else say({ role: "bot", kind: "text", tone: "bad", text: (e as Error).message });
    }
    setBusy("");
  }
  // "give?", "where is it": the latest ad as it is, never a change to it
  function showLatest() {
    const m = [...s.msgs].reverse().find((x): x is Extract<Msg, { kind: "ad" }> => x.role === "bot" && x.kind === "ad");
    if (!m) return;
    const z = m.size || s.size, rx = rxOf(m.tplId, z);
    if (premium && info?.remix && templateById(m.tplId)?.spec && s.product.image && !rx?.img && !rx?.err && !(remixKind(templateById(m.tplId)!.spec as unknown as Spec) === "mood" && designedLayout(templateById(m.tplId)!.spec as unknown as Spec))) { say({ role: "bot", kind: "text", text: "It's still being made. The picture shows on your ad above as soon as it's ready, nothing for you to do." }); return; }
    say({ role: "bot", kind: "ad", tplId: m.tplId, t: m.t, lang: m.lang, size: m.size, photo: m.photo, ex: m.ex, text: rx?.err ? "Here's your latest ad. Its premium picture didn't finish, so tap Try again on it." : "Here's your latest ad." });
  }
  // One change to the ad on screen, in their words. Photo and logo asks are read by rules (always the same result);
  // everything else (words, tone, angle, language) goes to the copywriter, which returns only what changes.
  async function editAd(ask: string) {
    const cur = { ...t };
    const shownHtml = renderAd(tpl, data, s.size);
    const hasPhoto = !!s.product.image, hasLogo = !!s.brand.logo;
    const rules = readAsk(ask);
    const notes: string[] = [];
    let ext: Extras = { ...(s.extras?.[tpl.id] || {}) };
    const cta = readCta(ask);
    if (cta !== undefined) {
      if (cta === null) { if (ext.cta) { ext = { ...ext, cta: null }; notes.push("Took the CTA button off."); } }
      else { ext = { ...ext, cta }; notes.push(`Added a **${cta.label}** button${cta.offer ? `, with “${cta.offer}” on its own line below it` : ""}, clear of your words.`); }
    }
    if (rules.cut !== undefined) {
      const had = !!cuts[s.product.image];
      up({ keepBg: !rules.cut });
      if (rules.cut && !had) notes.push("I couldn't cut this photo out cleanly (its background isn't plain). Pick a photo on a plain white background from the thumbnails, or upload one with 📎.");
      else notes.push(rules.cut ? "Removed the background: your product now sits right on the ad, no white box." : "Brought back the original photo with its background.");
    }
    if (rules.grow) {
      const z = Math.round(Math.min(1.9, Math.max(0.6, (ext.scale || 1) * rules.grow)) * 100) / 100;
      ext = { ...ext, scale: z };
      notes.push(z === 1.9 ? "That's as big as it goes in this format." : rules.grow > 1 ? "Made your product bigger." : "Made your product smaller.");
    }
    const covers = /\b(hid|hide|hides|hiding|hidden|cover|covers|covering|covered|overlap|overlaps|overlapping|block|blocks|blocking|on top of|chhup|chup)/i.test(ask) && rules.cut === undefined;
    if (covers && s.extras?.[tpl.id]?.product && rules.product === undefined) rules.product = { ...s.extras[tpl.id]!.product!, x: undefined, y: undefined, k: undefined, band: undefined };
    const said = /\b(top|bottom|left|right|upar|neeche)\b/i.test(ask); // they named a place: use it, else find the emptiest corner
    const placeProduct = (v: Extras["product"]) => {
      if (v === null) { ext.product = null; notes.push("Took the extra product photo off."); return; }
      if (!v) return;
      if (!hasPhoto) { notes.push("I don't have a product photo yet: tap 📎 to upload one."); return; }
      if (shows(shownHtml, base.product.image) && !ext.product && !covers && !/\b(another|second|extra|also|bigger|large)\b/i.test(ask)) { notes.push("Your product photo is already in this format. Say “add a second product photo” if you want one more."); return; }
      v = { ...v, pinned: said, x: undefined, y: undefined, k: undefined, band: undefined };
      const now = said ? v : placeFree(shownHtml, v, ext);
      ext.product = v; notes.push(now.band ? "This format has no empty space, so I made the ad a little smaller and gave your product photo its own strip at the bottom. Nothing is covered." : `Added your product photo where it doesn't cover any words, in every size.`);
    };
    const placeLogo = (v: Extras["logo"]) => {
      if (v === null) { ext.logo = null; notes.push("Took the logo off."); return; }
      if (!v) return;
      if (hasLogo && s.showLogo && shows(shownHtml, base.brand.logo) && !ext.logo) { notes.push("Your logo is already in this format."); return; }
      if (!hasLogo) { wantLogo.current = true; notes.push(`I couldn't find your logo on ${s.brand.site || "your site"}. Tap 📎 and upload it, and I'll put it on.`); return; }
      if (!said) v = { ...v, corner: emptiest(shownHtml, ext.product?.corner, true) };
      ext.logo = v; notes.push(`Added your ${s.brand.name} logo (${v.corner.replace("-", " ")}).`);
    };
    // Is there more to it than the photo/logo bit? ("add my logo and make it funnier")
    const bn = s.brand.name.replace(/[^\p{L}\p{N} ]/gu, "").trim();
    const askNoCta = cta === undefined ? ask : ask.replace(/\b(cta|call to action|button|shop now|buy now|order now|grab yours|grab now|get yours|get it now|book now|try now|claim now|add to cart|discount|off|free shipping|free delivery|cod|cash on delivery|below|above|under|over|beneath|code\s+\w+)\b|\d+\s*%|₹\s*\d[\d,]*/gi, " ");
    const rest = (bn ? askNoCta.replace(new RegExp(bn, "gi"), " ") : askNoCta).replace(/\b(please|pls|also|and|i need|i want|it|to|have|inside|in|the|my|own|real|a|an|use|add|include|put|show|place|with|on|at|of)\b/gi, " ")
      .replace(/\b(product|photo|image|pic|picture|logo|top|bottom|left|right|corner|bigger|smaller|big|small)\b/gi, " ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const needsWriter = !covers && (rest.split(/\s+/).filter((w) => w.length > 2).length >= 2 || (rules.product === undefined && rules.logo === undefined && !rules.grow && rules.cut === undefined && cta === undefined));
    let reply = "", words: Words = {}, lang: Lang | "" = "", size: Size | "" = "";
    if (needsWriter && info?.copy) {
      setBusy("copy");
      const th = say({ role: "bot", kind: "thinking", text: `Changing it: “${ask.slice(0, 80)}”…` });
      try {
        const r = await fetch("/api/edit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
          template: tpl.id, ask, current: cur, lang: s.lang, product: { name: s.product.name, price: withPrice(s.product).price, was: withPrice(s.product).was, about: s.about }, brand: { name: s.brand.name },
          hasPhoto, photoShown: shows(shownHtml, base.product.image) || !!ext.product, hasLogo, logoShown: !!ext.logo || shows(shownHtml, base.brand.logo) }) });
        const j = await r.json(); unsay(th);
        if (!r.ok) throw new Error(j.error || "Couldn't change it this time.");
        // only lines that really changed count, and its reply only stands when something did change
        words = Object.fromEntries(Object.entries((j.words || {}) as Words).filter(([k, v]) => tpl.fields.some((f) => f.key === k) && String(v ?? "").trim() && String(v) !== String(cur[k] ?? "")));
        reply = Object.keys(words).length || (j.lang && j.lang !== s.lang) || (j.size && j.size !== s.size) ? j.reply || "" : "";
        if (["en", "hl", "hi"].includes(j.lang) && j.lang !== s.lang) lang = j.lang;
        if (SIZES.includes(j.size) && j.size !== s.size) size = j.size;
        const ok = (c: unknown): Corner | undefined => (CORNERS.includes(c as Corner) ? (c as Corner) : undefined);
        if (rules.product === undefined && rules.cut === undefined && /\b(product|photo|image|pic)/i.test(ask) && j.product && typeof j.product.show === "boolean") rules.product = j.product.show ? { corner: ok(j.product.corner) || "bottom-right", size: ["s", "m", "l"].includes(j.product.size) ? j.product.size : "m" } : null;
        if (rules.logo === undefined && /\blogo\b/i.test(ask) && j.logo && typeof j.logo.show === "boolean") rules.logo = j.logo.show ? { corner: ok(j.logo.corner) || "top-left" } : null;
      } catch (e) { unsay(th); notes.push((e as Error).message); }
      setBusy("");
    } else if (needsWriter && !info?.copy) notes.push("I can add photos and logos here, but rewriting words needs the copywriter switched on (Cloudflare or Gemini key). You can still change any line with ✏️ Edit words.");
    if (rules.product !== undefined && rules.product !== "keep") placeProduct(rules.product);
    if (rules.logo !== undefined && rules.logo !== "keep") placeLogo(rules.logo);
    const nt = fillSlots({ ...cur, ...words }, s.product, s.brand);
    const nl = (lang || s.lang) as Lang, nz = (size || s.size) as Size;
    up((x) => ({ words: { ...x.words, [tpl.id]: nt }, edited: { ...x.edited, [tpl.id]: true }, extras: { ...(x.extras || {}), [tpl.id]: ext }, lang: nl, size: nz }));
    const changed = Object.keys(words).length || lang || size || rules.cut !== undefined || JSON.stringify(ext) !== JSON.stringify(s.extras?.[tpl.id] || {});
    const what = Object.keys(words).map((k) => { const f = tpl.fields.find((x) => x.key === k); return `the ${(f?.label || k).toLowerCase()} to “${String(nt[k]).slice(0, 60)}”`; });
    const rxNow = rxOf(tpl.id, nz), stillMaking = premium && remixable && !rxNow?.img && !rxNow?.err;
    const text = changed
      ? [reply || (what.length ? `Changed ${what.join(" and ")}.` : ""), ...notes, stillMaking ? "Your premium picture is still being made, so the change shows on it as soon as it's ready." : ""].filter(Boolean).join(" ") || "Done."
      : [...notes].filter(Boolean).join(" ") || "I couldn't make that change in this layout, so your ad is the same. Try saying it another way, like “make the headline shorter”.";
    if (changed) say({ role: "bot", kind: "ad", tplId: tpl.id, t: nt, lang: nl, size: nz, photo: s.photo || undefined, ex: ext, text });
    else say({ role: "bot", kind: "text", text });
  }
  // Draws the ad off-screen and finds a spot for the product photo that covers NO words.
  // Tries the asked size, then smaller; with no free spot at all, the photo gets its own strip (band) instead.
  // The product photo's spot is worked out for each size separately (a free spot at 1:1 isn't free at 9:16)
  function fitEx(adHtml: string, size: Size, e?: Extras): Extras | undefined {
    if (e?.cta && typeof document !== "undefined") {
      const ck = "cta|" + size + "|" + adHtml;
      let y = ctaCache.current.get(ck);
      if (y === undefined) { y = placeCta(adHtml, size); if (ctaCache.current.size > 60) ctaCache.current.clear(); ctaCache.current.set(ck, y); }
      e = { ...e, cta: { ...e.cta, y } };
    }
    if (!e?.product || e.product.pinned || typeof document === "undefined") return e;
    const key = size + "|" + e.product.size + "|" + (e.logo?.corner || "") + "|" + (cutSrc ? cutAr[s.product.image] || 1 : 0) + "|" + adHtml;
    let hit = fitCache.current.get(key);
    if (!hit) { hit = { ...e, product: placeFree(adHtml, e.product, e, size) }; if (fitCache.current.size > 60) fitCache.current.clear(); fitCache.current.set(key, hit); }
    return hit;
  }
  // Where the CTA goes: just under the words at the top (the headline and its line), or just above words at the
  // bottom, never on top of a word. Measured on the ad itself, for each size.
  function placeCta(adHtml: string, size: Size): number {
    const [w, h] = DIMS[size];
    const host = document.createElement("div");
    host.style.cssText = `position:fixed;left:-40000px;top:0;width:${w}px;height:${h}px;pointer-events:none`;
    host.innerHTML = adHtml; document.body.appendChild(host);
    const R = host.getBoundingClientRect(), rows: { t: number; b: number }[] = [];
    try {
      const walk = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent?.trim()) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        for (const r of rg.getClientRects()) if (r.width && r.height) rows.push({ t: r.top - R.top, b: r.bottom - R.top });
      }
    } finally { host.remove(); }
    const tallAd = h > w * 1.5, safeTop = tallAd ? 250 : 40, safeBot = tallAd ? 340 : 40, ctaH = 190;
    const free = (y: number) => y >= safeTop && y + ctaH <= h - safeBot && !rows.some((r) => r.b > y - 12 && r.t < y + ctaH + 12);
    const topRows = rows.filter((r) => r.t < h * 0.5), botRows = rows.filter((r) => r.t >= h * 0.5);
    const tries = [
      ...(topRows.length ? [Math.max(...topRows.map((r) => r.b)) + 36] : [safeTop + 20]),
      ...(botRows.length ? [Math.min(...botRows.map((r) => r.t)) - ctaH - 36] : [h - safeBot - ctaH]),
    ];
    for (const y of tries) if (free(y)) return Math.round(y);
    for (let y = safeTop; y + ctaH <= h - safeBot; y += 20) if (free(y)) return y;
    return Math.round(tries[0]);
  }
  function placeFree(adHtml: string, v: NonNullable<Extras["product"]>, ex: Extras, size: Size = s.size): NonNullable<Extras["product"]> {
    const [w, h] = DIMS[size];
    const host = document.createElement("div");
    host.style.cssText = `position:fixed;left:-40000px;top:0;width:${w}px;height:${h}px;pointer-events:none`;
    host.innerHTML = adHtml; document.body.appendChild(host);
    const R = host.getBoundingClientRect();
    const words: DOMRect[] = [], pics: DOMRect[] = [];
    let bg = "";
    try {
      const root = host.firstElementChild as HTMLElement | null;
      if (root) { const c = getComputedStyle(root).backgroundColor; bg = c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c) ? c : ""; }
      const walk = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent?.trim()) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        for (const r of rg.getClientRects()) if (r.width && r.height) words.push(r);
      }
      host.querySelectorAll("img").forEach((im) => { const r = im.getBoundingClientRect(); if (r.width > 40) pics.push(r); });
    } finally { host.remove(); }
    const overlap = (a: { x: number; y: number; k: number; kh?: number }, r: { left: number; top: number; width: number; height: number }, p: number) => {
      const x = r.left - R.left, y = r.top - R.top, ah = a.kh ?? a.k;
      return Math.max(0, Math.min(a.x + a.k + p, x + r.width) - Math.max(a.x - p, x)) * Math.max(0, Math.min(a.y + ah + p, y + r.height) - Math.max(a.y - p, y));
    };
    const tallAd = h > w * 1.5, top = tallAd ? 250 : 30, bottom = tallAd ? 340 : 30;
    const logo = ex.logo ? { left: R.left + (ex.logo.corner.endsWith("left") ? 30 : w - 380), top: R.top + (ex.logo.corner.startsWith("top") ? top : h - bottom - 110), width: 350, height: 110 } : null;
    // A cut-out has no box, so it can go big; its spot takes the product's real shape (wide, tall or square)
    const ar = cutSrc ? Math.min(2.4, Math.max(0.42, cutAr[s.product.image] || 1)) : 1;
    const want = { s: 0.22, m: 0.3, l: 0.4 }[v.size];
    const sizes = (cutSrc && v.size !== "s" ? [0.5, 0.44, 0.38, want, 0.26, 0.22, 0.18, 0.15] : [want, 0.26, 0.22, 0.18, 0.15]).filter((x, i, a) => (cutSrc || x <= want) && a.indexOf(x) === i);
    for (const f of sizes) {
      const side = f * w, kw = Math.round(Math.min(w - 60, side * Math.sqrt(ar))), kh = Math.round(side / Math.sqrt(ar));
      const k = kw; let best: { x: number; y: number; cost: number } | null = null;
      for (let y = top; y + kh <= h - bottom; y += 18) for (let x = 30; x + kw <= w - 30; x += 18) {
        const a = { x, y, k: kw, kh };
        if (words.some((r) => overlap(a, r, 16) > 0)) continue;   // never on top of a word
        if (logo && overlap(a, logo, 10) > 0) continue;
        const cost = pics.reduce((c, r) => c + overlap(a, r, 0), 0) / (kw * kh) * 3 + Math.min(x, w - x - k, y, h - y - k) / w + (y < h * 0.3 ? 0.2 : 0); // and not up in the headline area // fewest pictures covered, close to an edge
        if (!best || cost < best.cost) best = { x, y, cost };
      }
      if (best) return { ...v, x: best.x, y: best.y, k, kh, corner: `${best.y < h / 2 ? "top" : "bottom"}-${best.x < w / 2 ? "left" : "right"}` as Corner, band: undefined };
    }
    return { ...v, x: undefined, y: undefined, k: undefined, band: { bg: bg || s.brand.paper } };
  }
  // Draws the ad off-screen and measures how much text and picture sits in each corner: the emptiest one wins
  function emptiest(adHtml: string, taken?: Corner, top = false): Corner {
    const [w, h] = DIMS[s.size];
    const host = document.createElement("div");
    host.style.cssText = `position:fixed;left:-40000px;top:0;width:${w}px;height:${h}px;pointer-events:none`;
    host.innerHTML = adHtml; document.body.appendChild(host);
    const R = host.getBoundingClientRect(), box = 0.34;
    const score: Record<Corner, number> = { "top-left": 0, "top-right": 0, "bottom-left": 0, "bottom-right": 0 };
    try {
      host.querySelectorAll("*").forEach((el) => {
        const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
        if (!text && el.tagName !== "IMG" && el.tagName !== "svg") return;
        const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
        for (const c of CORNERS) {
          const [v, hz] = c.split("-");
          const x0 = R.left + (hz === "left" ? 0 : w * (1 - box)), y0 = R.top + (v === "top" ? 0 : h * (1 - box));
          const ox = Math.max(0, Math.min(r.right, x0 + w * box) - Math.max(r.left, x0)), oy = Math.max(0, Math.min(r.bottom, y0 + h * box) - Math.max(r.top, y0));
          score[c] += ox * oy * (text ? 3 : 1); // covering words is worse than covering a picture
        }
      });
    } finally { host.remove(); }
    const order = (top ? ["top-left", "top-right", "bottom-left", "bottom-right"] : ["bottom-right", "bottom-left", "top-right", "top-left"]) as Corner[];
    return order.filter((c) => c !== taken).sort((a, b) => score[a] - score[b] || order.indexOf(a) - order.indexOf(b))[0];
  }
  function useLogo() {
    const img = upload.current; if (!img) return;
    upload.current = ""; wantLogo.current = false;
    say({ role: "user", text: "It's my logo" });
    const cur = s.extras?.[tpl.id] || {};
    const withLogo = { ...data, brand: { ...data.brand, logo: proxied(img) } };
    const own = shows(renderAd(tpl, withLogo, s.size), proxied(img)); // the format has its own logo spot: it fills in by itself
    const ext: Extras = own ? { ...cur, logo: null } : { ...cur, logo: cur.logo || { corner: emptiest(renderAd(tpl, data, s.size), cur.product?.corner, true) } };
    keepLogo(s.brand.site, img);
    up((x) => ({ brand: { ...x.brand, logo: img }, showLogo: true, extras: { ...(x.extras || {}), [tpl.id]: ext } }));
    say({ role: "bot", kind: "ad", tplId: tpl.id, t, lang: s.lang, size: s.size, photo: s.photo || undefined, ex: ext, text: "Your logo is on. Say “move the logo to the bottom right” to move it, or “remove the logo” to take it off." });
  }
  const firstLine = (tp: Template) => `Your ${qn(tp.name)}.`;
  // A product just arrived: if they came from a format, make that format right away; otherwise ask what the ad is for
  function afterProduct(pr: Product, br: Brand, about = "", lang?: Lang) {
    const tp = templateById(chosen.current || s.pick);
    if (tp && !s.msgs.some((m) => m.role === "bot" && m.kind === "ad")) { // their picked layout: nothing is made until they OK the photo and logo
      up({ tplId: tp.id, mode: "template", ...(tp.size ? { size: tp.size } : {}) });
      pendingMake.current = { tp, lang };
      const flux = premium && !!info?.remix && !!(tp.spec as unknown as Spec | undefined);
      say({ role: "bot", kind: "text", cuts: true, text: flux
        ? `Here's the photo and logo I'll use for your **${qn(tp.name)}**. Tap a clearer photo above if needed.`
        : `Here's your product and logo for your **${qn(tp.name)}**. Tap a cleaner photo above if needed.`, chips: flux ? [MAKE_IT, NEW_PHOTO, CHANGE_LOGO] : [MAKE_IT, NEW_PHOTO, CHANGE_LOGO, NO_GIFT] });
      return;
    }
    // no layout picked yet: only the researched ideas below (what people run for this kind of product), no separate picks block
    if (mode === "photo") { // listing photos: no ad goals, just the look
      if (pendingShot.current) { const ask = pendingShot.current; pendingShot.current = ""; shoot(ask, { fresh: true, imgs: pr.image ? [pr.image] : undefined }); return; }
      say({ role: "bot", kind: "text", text: "Pick a scene, or say the look:", chips: [PICK_SCENE, ...presetsFor(`${pr.name} ${about}`).slice(0, 5).map((p) => p.label)] });
      return;
    }
    suggest(pr, br, about);
  }
  // Ideas for THEIR product, straight away: quick picks now, then researched ones (what rivals run, what's booming)
  async function suggest(pr: Product, br: Brand, about = "") {
    const run = ++suggestRun.current; // a newer product stops this one's checking
    const kind = await kindOf(pr.name || "", about);
    // 1) ad ideas for THIS product (the angles brands use for it: before/after, the problem first, a quirky line, a gift…),
    //    each shown made with their product and a line on what it does. One free text call; layouts from the library.
    const headKey = (tp: Template) => (tp.fields.find((f) => /^(headline|title|hook|hl|big|quote|line)$/i.test(f.key)) || tp.fields.find((f) => /head|title/i.test(f.key)))?.key;
    const lib = libraryFor(kind, [], 80).filter((x) => { const tp = templateById(x.tplId) as (Template & { tags?: string[] }) | null; return !!tp && !!headKey(tp) && !(tp.tags || []).includes("festive"); }).slice(0, 40); // no festival greetings as ideas // an idea needs a headline to show
    const iid = say({ role: "bot", kind: "ideas", ideas: [], loading: true, text: "Writing ad ideas for your product…" });
    let ideas: Idea[] = [];
    try {
      const c = new AbortController(); const t = setTimeout(() => c.abort(), 12000);
      const r = await fetch("/api/angles", { method: "POST", signal: c.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ product: pr.name, about: about.slice(0, 500), price: pr.price, was: pr.was, layouts: lib.map((x) => { const tp = templateById(x.tplId) as (Template & { fam?: string[] }) | null; return { id: x.tplId, name: x.title, why: x.why, fam: tp?.fam || [] }; }) }) }).finally(() => clearTimeout(t));
      const j = await r.json().catch(() => ({}));
      ideas = (Array.isArray(j.ideas) ? j.ideas : []).map((a: { title: string; headline: string; why: string; tpl: string }) => ({ tplId: a.tpl, title: a.title, angle: `${a.title}: ${a.headline}`, hook: a.headline, why: a.why, seen: "", stage: (templateById(a.tpl)?.stage || "tofu") as Stage, usesPrice: false }));
    } catch { /* the layouts alone below */ }
    if (run !== suggestRun.current) { unsay(iid); return; }
    const gotIdeas = ideas.length >= 4;
    if (!gotIdeas) ideas = lib.slice(0, 12);
    up((x) => ({ msgs: x.msgs.map((y) => (y.id === iid ? { id: iid, role: "bot", kind: "ideas", ideas, text: gotIdeas ? `${ideas.length} ad ideas for your product, made with it. Tap one to make it:` : "Ad layouts for your product, made with it. Tap one to make it:" } as Msg : y)) }));
    // 2) ads running right now for the same kind of product, with the brand and how long each has run: from the
    //    Burrow extension when it's installed (free, in their browser), else from the Ad Library through Apify.
    //    They come in below the templates when ready; nothing waits on them.
    const id = say({ role: "bot", kind: "comps", loading: true, ads: [], shown: 12, text: "Also finding ads brands run now for products like yours…" });
    const show = (ads: CompAd[]) => { if (run !== suggestRun.current) { unsay(id); return; } if (ads.length) up((x) => ({ msgs: x.msgs.map((y) => (y.id === id ? { id, role: "bot", kind: "comps", ads, shown: 12, text: "Winning ads running now for products like yours. Tap one to make yours:" } as Msg : y)) })); else up((x) => ({ msgs: x.msgs.map((y) => (y.id === id ? noLive : y)) })); };
    const noLive = { id, role: "bot", kind: "text", text: "No brands are running image ads for this kind of product on Meta right now, so the ideas above are your best starting point." } as Msg;
    // Two minutes at most from here, whatever happens: after that it shows what it found, or goes quietly
    const end = Date.now() + 110000;
    const guard = setTimeout(() => up((x) => ({ msgs: x.msgs.map((y) => (y.id === id && y.role === "bot" && y.kind === "comps" && y.loading ? noLive : y)) })), 120000);
    let best: CompAd[] = [];
    try {
      const ext = await fromExtension(pr.name).catch(() => null);
      if (ext?.length) { best = ext; return; }
      const get = async (qs: string, ms: number) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), Math.max(1000, Math.min(ms, end - Date.now()))); try { const r = await fetch("/api/competitors?" + qs, { signal: c.signal }); return await r.json(); } catch { return null; } finally { clearTimeout(t); } };
      const j = await get(new URLSearchParams({ q: pr.name || "", about: about.slice(0, 380), brand: br.name || "", site: br.site || "" }).toString(), 25000);
      if (Array.isArray(j?.ads) && j.ads.length) { best = j.ads; return; }
      const runs: string[] = Array.isArray(j?.runs) ? j.runs : [];
      if (!runs.length) return;
      const qs = new URLSearchParams({ runs: runs.join(","), words: (j.words || []).join(","), brand: br.name || "", site: br.site || "", q: pr.name || "" }).toString();
      for (let k = 0; Date.now() < end - 3000 && run === suggestRun.current; k++) {
        await new Promise((r) => setTimeout(r, k < 1 ? 6000 : 4000));
        const last = Date.now() >= end - 25000; // the last look takes what the reads have found so far
        const c = await get(last ? qs + "&final=1" : qs, 20000);
        if ((c?.done || last) && Array.isArray(c?.ads)) best = c.ads; // only the final, checked list (same kind of product)
        if (c?.done || last) break;
      }
    } catch { /* shows what it has */ } finally { clearTimeout(guard); show(best); }
  }
  // What kind of product it is (kids, jewellery, food…), which decides the templates: its name first, then its
  // description, and only when neither says, a short AI check (at most 5 seconds; none found means "any product")
  async function kindOf(name: string, about: string): Promise<string | null> {
    const k = productKind(name) || productKind(about.slice(0, 200));
    if (k) { kindRef.current = k; return k; }
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 5000);
    try { const j = await (await fetch("/api/kind?" + new URLSearchParams({ q: name, about: about.slice(0, 300) }), { signal: c.signal })).json(); kindRef.current = j.kind || null; } catch { kindRef.current = null; } finally { clearTimeout(t); }
    return kindRef.current;
  }
  // The Burrow Ad Library extension, when installed, answers from the person's own browser (free). Nothing installed: null
  function fromExtension(q: string): Promise<CompAd[] | null> {
    return new Promise((res) => {
      if (typeof window === "undefined") return res(null);
      const rid = Math.random().toString(36).slice(2);
      const done = (v: CompAd[] | null) => { window.removeEventListener("message", on); clearTimeout(tm); res(v); };
      const on = (e: MessageEvent) => { const d = e.data; if (e.source === window && d && d.type === "burrow:ads:result" && d.rid === rid) done(Array.isArray(d.ads) ? (d.ads as CompAd[]).filter((a) => a && a.img && a.brand).slice(0, 36) : null); };
      window.addEventListener("message", on);
      const tm = setTimeout(() => done(null), (window as unknown as { __burrowExt?: boolean }).__burrowExt ? 45000 : 1500);
      window.postMessage({ type: "burrow:ads", rid, q, country: "IN" }, window.location.origin);
    });
  }
  // "Make mine like this": their product in that ad's layout and style (the AI ad mode copies the reference ad)
  async function likeThis(a: CompAd) {
    if (busy) return;
    try {
      const d = await shrink(proxied(a.img), 1200, 0.9);
      upload.current = d;
      say({ role: "user", text: `Make mine like this ${a.brand} ad`, img: d });
      useUpload(COPY_REF, true);
    } catch { say({ role: "bot", kind: "text", tone: "bad", text: "Couldn't load that ad's picture. Try another one." }); }
  }


  // "Show 12 more": 12 real ads they haven't seen, a different angle each time
  async function moreIdeasNow() {
    const seen = s.msgs.flatMap((m) => (m.role === "bot" && m.kind === "ideas" ? m.ideas.map((x) => x.tplId) : []));
    const more = libraryFor(kindRef.current ?? productKind(s.product.name || ""), seen, 12);
    say({ role: "user", text: "Show 12 more" });
    if (!more.length) { say({ role: "bot", kind: "text", text: "That's every template that suits your product." }); return; }
    say({ role: "bot", kind: "ideas", ideas: more, text: "12 more layouts, made with your product:" });
  }
  function moreComps(m: Extract<Msg, { kind: "comps" }>) {
    if (m.shown < m.ads.length) { up((x) => ({ msgs: x.msgs.map((y) => (y.id === m.id && y.role === "bot" && y.kind === "comps" ? { ...y, shown: y.shown + 12 } : y)) })); return; }
    const seen = s.msgs.flatMap((y) => (y.role === "bot" && y.kind === "ideas" ? y.ideas.map((x) => x.tplId) : []));
    const more = libraryFor(kindRef.current ?? productKind(s.product.name || ""), seen, 12);
    say({ role: "user", text: "Show 12 more" });
    if (!more.length) { say({ role: "bot", kind: "text", text: "That's every template that suits your product." }); return; }
    say({ role: "bot", kind: "ideas", ideas: more, text: "12 more winning ad templates:" });
  }


  // "Show the price in the ad?" once per chat, before the first ad, and only when there is a price
  const MAKE_IT = "✅ Looks right, make it", NEW_PHOTO = "📎 Use another photo", CHANGE_LOGO = "🏷️ Change logo", MORE_FITS = "More layouts that suit it", NO_GIFT = "🎁 Add a free gift from my photo";
  // The next best library layouts for this product (skips the ones already shown)
  function morePicks(echo = true) {
    const seen = s.msgs.flatMap((m) => (m.role === "bot" && m.kind === "picks" ? m.ids : []));
    const fit = bestFits(s.product.name, s.about, 6, [...seen, s.tplId]);
    if (echo) say({ role: "user", text: MORE_FITS });
    if (!fit.ids.length) { say({ role: "bot", kind: "text", text: "That's every layout that suits this product. Browse all 400+ in Templates." }); return; }
    say({ role: "bot", kind: "picks", ids: fit.ids, text: `More layouts that suit ${KIND_LABEL[fit.kind]}${premium && info?.remix ? ". Tap one and I'll make it with your product" : ", made with your product. Tap one"}:` });
  }
  const MORE_TPL = "🧩 Explore more templates";
  const PRICE_SHOW = "💰 Show the price", PRICE_OFF = "🏷️ Show the offer (MRP → price)", PRICE_NONE = "🙅 No price";
  function needPrice() { return !s.price && !!s.product.price && !s.msgs.some((m) => m.role === "bot" && (m.kind === "ad" || m.kind === "design")); }
  function askPrice(then: Idea | string) {
    pendingIdea.current = then;
    const p = s.product;
    say({ role: "bot", kind: "text", text: `One thing first: should the price be in the ad${p.price ? ` (${rupee(p.price)}${p.was && p.was > p.price ? `, MRP ${rupee(p.was)}` : ""})` : ""}?`, chips: p.was && p.price && p.was > p.price ? [PRICE_OFF, PRICE_SHOW, PRICE_NONE] : [PRICE_SHOW, PRICE_NONE] });
  }
  function setPrice(pick: NonNullable<Session["price"]>) {
    priceRef.current = pick; up({ price: pick });
    const next = pendingIdea.current; pendingIdea.current = null;
    if (typeof next === "string") send(next, false);
    else if (next) runIdea(next);
  }
  // Before every ad: which offer line goes on it, and whose words (written for them, their brand's own, or theirs)
  type Prep = { offer: string; font: "tpl" | "brand" };
  const prepRef = useRef<Prep>({ offer: "", font: "tpl" });
  function offersFor(p: Product): string[] {
    const out: string[] = [];
    if (p.price && p.was && p.was > p.price) out.push(`${Math.round((1 - p.price / p.was) * 100)}% off: now ${rupee(p.price)} (MRP ${rupee(p.was)})`);
    if (p.price) out.push(`Just ${rupee(p.price)}`);
    return out;
  }
  function runIdea(x: Idea) {
    const tp = templateById(x.tplId); if (!tp) return;
    say({ role: "user", text: `Make “${x.hook ? x.title : tp.name}”` });
    say({ role: "bot", kind: "prep", idea: x, offers: offersFor(s.product), text: "Before I make it, pick the offer line and the font:" });
  }
  function runIdeaWith(x: Idea, o: Prep, card?: string) {
    const tp = templateById(x.tplId); if (!tp) return;
    prepRef.current = o;
    const off = o.offer.trim(), none = !off || off === "none", bf = o.font === "brand" && !!brandFont;
    priceRef.current = none ? "none" : "off"; up({ price: priceRef.current, bfont: bf });
    if (card) up((z) => ({ msgs: z.msgs.map((m) => (m.id === card && m.role === "bot" && m.kind === "prep" ? { ...m, done: [none ? "No price" : `Offer: ${off}`, bf ? `your brand's font (${brandFont})` : "the template's font"].join(" · ") } : m)) }));
    const offerNote = none ? " Don't show any price or discount." : ` Show this offer line exactly: “${off}”.`;
    const idea = `${x.hook ? `The idea: ${x.title}. ${x.angle}. Use this headline (you may tighten it): “${x.hook}”.` : `Write it for this layout: ${tp.why || tp.name}.`}${offerNote}`;
    if (mode === "design") { designFromTemplate(tp, idea, [none ? "No price or discount anywhere." : `Show the offer line “${off}” clearly, in the layout's style.`, bf ? `Set all the text in the brand's own font, ${brandFont}, exactly as drawn in the layout.` : ""].filter(Boolean).join(" "), x.hook ? x.title : tp.name, bf); return; }
    up({ tplId: tp.id, mode: "template" });
    writeCopy(idea, s.lang, { tpl: tp, first: !s.msgs.some((m) => m.role === "bot" && m.kind === "ad"), name: x.hook ? x.title : undefined });
  }
  // AI ad (GPT and the other image engines) from a template: the template is filled with this product's words and
  // drawn first, and that picture goes to the image model as the layout to recreate, so a forum thread stays a
  // forum thread and a timeline keeps its rows, with the words spelled exactly
  async function designFromTemplate(tp: Template, idea: string, extra: string, name: string, bf = false) {
    if (!s.product.image) { say({ role: "bot", kind: "text", text: "I need your product photo first. Paste the product link or tap 📎." }); return; }
    setBusy("design");
    const th = say({ role: "bot", kind: "thinking", text: `Writing your ${qn(name)} and laying it out…` });
    const pr = withPrice(s.product), br = s.brand, lang = s.lang;
    const cur = fillWords(tp, lang, pr, br);
    let words: Words = cur;
    try {
      if (info?.copy) {
        const r = await fetch("/api/fill", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ template: tp.id, product: { name: pr.name || "our product", price: pr.price, was: pr.was, about: s.about }, brand: { name: br.name, site: br.site, ...s.tone }, lang, current: cur, idea }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.t) words = keepReviewsReal(tp, fillSlots(Object.fromEntries(tp.fields.map((f) => [f.key, String(String(j.t[f.key] ?? "").trim() ? j.t[f.key] : cur[f.key] ?? "")])), pr, br), s.about);
      }
    } catch { /* the template's own words, filled for this product */ }
    let layout = "";
    try { layout = await exportSize(s.size, tp, words, lang, "", undefined, bf); } catch { /* falls back to words only */ }
    unsay(th); setBusy("");
    up((x) => ({ words: { ...x.words, [tp.id]: words } }));
    if (!layout) { direct(`Make a static ad in the style of a “${tp.name}” ad. ${idea}`, { fresh: true }); return; }
    direct(`Make my ${qn(name)} ad: recreate the attached layout exactly, with my real product. ${extra}`, { fresh: true, refImage: layout, tplRef: true, extra });
  }
  // No template choice needed: start with a strong format for this product and write it straight away
  function firstAd(pr: Product, br: Brand, about = "") {
    const tp = templateById(pr.was && pr.price && pr.was > pr.price ? "price-drop" : "search-autocomplete")!;
    up({ tplId: tp.id });
    writeCopy("", s.lang, { tpl: tp, product: pr, brand: br, about, first: true });
  }
  async function makePhoto(sceneText = scene) {
    if (!s.product.image) { say({ role: "bot", kind: "text", text: "I need your product photo first. Paste the product link or tap 📎." }); return; }
    setBusy("photo");
    const th = say({ role: "bot", kind: "thinking", text: `Shooting your product: ${sceneText}… (5-20 seconds)` });
    const engine = pEngine || "puter-gemini"; // the photo model they picked (their key first), same as Product photos
    try {
      const prompt = photoPrompt({ product: s.product.name || "the product", brand: s.brand.name, scene: sceneText, space: "top", colors: [s.brand.primary, s.brand.second] });
      let img: string;
      if (engine.startsWith("puter")) img = await puterPhoto(engine, prompt, await shrink(proxied(s.product.image), 1024), s.size);
      else {
        const ref = await shrink(proxied(s.product.image), engine === "cloudflare" ? 500 : 1280, 0.92);
        const r = await fetch("/api/photo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ engine, aspect: s.size, image: ref, productName: s.product.name, brandName: s.brand.name, scene: sceneText, space: "top", colors: [s.brand.primary, s.brand.second] }) });
        const j = await r.json().catch(() => ({ error: "The server didn't answer. Try again." }));
        if (!r.ok || !j.image) throw new Error(j.error || "No photo came back.");
        img = j.image;
      }
      photos.current = [img, ...photos.current]; force((n) => n + 1);
      unsay(th);
      const photoTpl = tpl.usesPhoto ? tpl : templateById("meme-caption")!;
      up({ photo: img, tplId: photoTpl.id });
      if (photoTpl.id !== tpl.id && !s.edited[photoTpl.id]) { setBusy(""); await writeCopy("", s.lang, { tpl: photoTpl }); return; }
      say({ role: "bot", kind: "ad", tplId: photoTpl.id, t: wordsFor(photoTpl), lang: s.lang, photo: img, text: tpl.usesPhoto ? "Fresh from the shoot. It's in your ad now." : "Fresh from the shoot. I put it in “Meme caption” so you can see it big. Lock screen and Advertorial use photos too." });
    } catch (e) { unsay(th); say({ role: "bot", kind: "text", tone: "bad", text: (e as Error).message }); }
    setBusy("");
  }

  async function saveImg(src: string, name: string) {
    track("download", { what: "image" });
    if (src.startsWith("data:")) return saveAs(src, name);
    try { const b = await (await fetch(proxied(src))).blob(); saveAs(URL.createObjectURL(b), name); } catch { window.open(src, "_blank"); }
  }
  // ── export ──
  const fontCss = useRef<string | null>(null);
  async function exportSize(size: Size, tt: Template = tpl, words: Words = t, lang: Lang = s.lang, ph = s.photo, ext: Extras | undefined = s.extras?.[tt.id], bf?: boolean): Promise<string> {
    const [w, h] = DIMS[size];
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-30000px;top:0;pointer-events:none";
    const dd = { ...base, photo: ph ? proxied(ph) : undefined, t: words, lang };
    let raw = renderAd(tt, dd, size);
    if (bf !== undefined && brandFont) raw = bf ? (raw.includes('class="ms bfont') ? raw : raw.replace(/class="ms\b/, 'class="ms bfont')) : raw.replace('class="ms bfont', 'class="ms');
    host.innerHTML = addExtras(raw, dd, size, fitEx(raw, size, ext));
    rootRef.current!.appendChild(host);
    try {
      const node = host.firstElementChild as HTMLElement;
      await Promise.all([...node.querySelectorAll("img")].map((i) => (i.complete ? Promise.resolve() : i.decode().catch(() => null))));
      await document.fonts.ready;
      await fitText(host);
      const g = rxOf(tt.id, size)?.grid; if (g && rxOf(tt.id, size)?.img) clearOfProduct(host, g, w, h);
      await fixContrast(host);
      if (fontCss.current === null) fontCss.current = await getFontEmbedCSS(node).catch(() => "");
      return await toPng(node, { width: w, height: h, pixelRatio: 1, fontEmbedCSS: fontCss.current || undefined, cacheBust: false });
    } finally { host.remove(); }
  }
  async function download(all = false, m?: Extract<Msg, { kind: "ad" }>) {
    track("download", { what: all ? "all_ads" : "ad" });
    setBusy("export");
    try {
      const tt = (m && templateById(m.tplId)) || tpl;
      for (const z of all ? SIZES : [s.size]) saveAs(await exportSize(z, tt, m?.t || t, m?.lang || s.lang, m ? m.photo || "" : s.photo, m ? m.ex : s.extras?.[tt.id]), `${s.brand.name}-${tt.id}-${z.replace(":", "x")}.png`);
    } catch (e) { say({ role: "bot", kind: "text", tone: "bad", text: "Couldn't export: " + (e as Error).message }); }
    setBusy("");
  }

  // ── the composer: links, uploads, and plain-language requests ──
  // Photos (picked, pasted or dropped) wait in the box, like in ChatGPT. Nothing is sent until they press send.
  async function addFiles(fs: File[]) {
    const list = fs.filter((f) => /^image\//.test(f.type));
    if (!list.length) return;
    const ds = await Promise.all(list.map(async (f) => shrink(await fileToData(f), 1600, 0.92)));
    setAtt((a) => { const all = [...a, ...ds]; if (all.length > 3) say({ role: "bot", kind: "text", text: "Up to 3 photos at a time, so I kept the first 3." }); return all.slice(0, 3); });
    document.getElementById("cm-input")?.focus();
  }
  // Sent: the photos (and their message) go into the chat together
  async function useImages(ds: string[], text: string) {
    // Product photo mode: no name or price needed. Up to 3: other angles of one product, or several products in one shot
    if (mode === "photo") {
      say({ role: "user", text: text || (ds.length > 1 ? `Here are ${ds.length} photos` : "Here's my product photo"), imgs: ds });
      // "I've attached my logo, put it top left": take the logo out of the product photos, paste the real file on every shot
      let logo: { img: string; at: LogoPos } | undefined;
      // "add a logo in top left" with one picture attached, after a photo is made: that picture IS the logo. It goes on the
      // last photo as the real file, in code: the photo stays exactly as it was (never sent to the image model as a product)
      if (ds.length === 1 && lastShot && /\blogo\b/i.test(text)) {
        const lg = await cutFlatBg(ds[0]);
        const at = logoPosFrom(near(text, "logo")) || "tl";
        up((x) => ({ brand: { ...x.brand, logo: lg }, showLogo: true, logoAt: at }));
        keepLogo(s.brand.site, lg);
        await logoOnLast(lg, at);
        return;
      }
      // A logo sent with the product photos (said or not): a flat few-colour picture far more logo-like than the rest
      const sc = ds.length > 1 ? await Promise.all(ds.map(logoLikeness)) : [];
      const top = sc.length ? Math.max(...sc) : 0, rest = sc.filter((v) => v !== top);
      if (ds.length > 1 && (/\blogo\b/i.test(text) || (top >= 0.9 && rest.every((v) => v < top - 0.3)))) {
        const i = sc.indexOf(top);
        const lg = await cutFlatBg(ds[i]);
        ds = ds.filter((_, k) => k !== i); // the logo isn't sent to the image model, so it can't redraw it wrong
        const at = logoPosFrom(near(text, "logo")) || "tl";
        logo = { img: lg, at };
        up((x) => ({ brand: { ...x.brand, logo: lg }, showLogo: true, logoAt: at }));
        keepLogo(s.brand.site, lg);
        say({ role: "bot", kind: "logo", site: s.brand.site || "", logos: [lg], done: lg, text: `This is your logo. I'll paste the real file ${logoPosName[at]} on every photo in this chat, so it never changes.` });
      }
      up({ product: { ...s.product, image: ds[0], name: s.product.name || "" }, pics: ds.slice(1), images: [...ds, ...s.images] });
      const ask = text || pendingShot.current; pendingShot.current = "";
      if (ask && !looksLikeLink(ask)) { shoot(ask, { fresh: true, imgs: ds, logo }); return; }
      say({ role: "bot", kind: "text", text: `Got ${ds.length > 1 ? `your ${ds.length} photos. I'll use them all together` : "it"}. Now say the look, like **“beige background, minimal props”**, pick a ready-made scene, or tap one:`, chips: [PICK_SCENE, ...presetsFor(`${s.product.name} ${s.about}`).slice(0, 5).map((p) => p.label)] });
      return;
    }
    const d = ds[0];
    // After an ad is made, a picture sent with words is about THAT ad, the way ChatGPT works: a logo goes on it, a
    // "like this" picture is a layout to copy, anything else is a reference for changing it. Their words are never dropped.
    const made = lastMade();
    if (made && ds.length === 1 && !refPick.current) {
      const saysLogo = /\blogo\b/i.test(text);
      const looksLogo = saysLogo || (!/\b(like this|this style|this layout|same as this|copy this|reference|product)\b/i.test(text) && (await logoLikeness(d).catch(() => 0)) >= 0.9);
      if (looksLogo) { await logoOnMade(made, d, text); return; }
      if (text && /\b(like this|this style|this layout|same (as|like) this|copy this|make (it|mine) like)\b/i.test(text)) { upload.current = d; say({ role: "user", text, img: d }); useUpload(COPY_REF, true); return; }
      if (text && made.kind !== "ad") { say({ role: "user", text, img: d }); direct(`${text} (Change the last ad; the attached picture is only a reference for this change.)`, { refImage: d }); return; }
    }
    if (text) setInput(text); // other modes: the photo first, their words stay in the box for the next step
    if (refPick.current) { refPick.current = false; upload.current = d; say({ role: "user", text: "Make mine like this ad", img: d }); useUpload(COPY_REF, true); return; }
    if (hasProduct && s.msgs.some((m) => m.role === "bot" && (m.kind === "ad" || m.kind === "design" || m.kind === "shot"))) {
      upload.current = d;
      say({ role: "user", text: "Here's an image", img: d });
      say({ role: "bot", kind: "text", text: "What should I do with this image?", chips: wantLogo.current ? [AS_LOGO, AS_PRODUCT, AS_BG] : [AS_PRODUCT, AS_LOGO, AS_BG, COPY_REF] });
      return;
    }
    // The template they picked (a screenshot of it, or the same picture) is never taken as their product photo
    const pickTp = templateById(chosen.current || s.pick);
    if (pickTp?.thumb && (await sameImage(d, pickTp.thumb))) {
      say({ role: "user", text: "Here's the template", img: d });
      say({ role: "bot", kind: "text", text: s.product.image ? `That's the **${qn(pickTp.name)}** template you picked. I'll keep using your product's own photo from your link.` : `That's the **${qn(pickTp.name)}** template you picked, so it isn't your product. Paste your product link, or tap 📎 to upload a photo of the product itself.` });
      return;
    }
    // Their product already came from a link: a new picture could be anything, so ask what it is
    if (hasProduct && s.product.image) {
      upload.current = d;
      say({ role: "user", text: "Here's an image", img: d });
      say({ role: "bot", kind: "text", text: "I already have your product's photo from your link. What should I do with this image?", chips: [AS_PRODUCT, AS_LOGO, AS_BG, COPY_REF] });
      return;
    }
    say({ role: "user", text: "Here's my product photo", img: d });
    const np = { ...s.product, image: d, name: s.product.name || "My product" };
    setProduct(np, { images: [d, ...s.images] });
    if (chosen.current && !s.product.name) { // the words need to know what it is
      needName.current = true;
      say({ role: "bot", kind: "text", text: "Lovely photo. What's it called, and the price? Type it like **Onion Hair Oil ₹449** (add the MRP too if you like: ₹449 MRP ₹599)." });
      return;
    }
    say({ role: "bot", kind: "product", text: "Lovely photo. Add the product name and price below so the ads get them right." });
    if (!s.msgs.some((m) => m.role === "bot" && m.kind === "ad")) afterProduct(np, s.brand, s.about);
  }
  function send(raw: string, echo = true) {
    const text = raw.trim();
    if (listening) stopVoice();
    if (att.length && busy !== "link") { const ds = att; setAtt([]); setInput(""); useImages(ds, text); return; }
    if (!text || busy === "link") return;
    setInput("");
    if (looksLikeLink(text)) { say({ role: "user", text }); readLink(text); return; }
    if (echo && hasProduct && mode !== "photo" && needPrice() && !/\b(price|₹|rs\.?|discount|off|mrp|offer|sale)\b/i.test(text)) { say({ role: "user", text }); askPrice(text); return; }
    if (echo) say({ role: "user", text });
    const low = text.toLowerCase();
    if (needName.current && hasProduct) { // "Onion Hair Oil ₹449 MRP ₹599"
      needName.current = false;
      const nums = [...text.matchAll(/(?:₹|rs\.?\s*|inr\s*)?(\d[\d,]*(?:\.\d+)?)/gi)].map((m) => money(m[1])).filter((n): n is number => !!n && n >= 10);
      const name = text.replace(/(mrp|price|was|now|at|for)?\s*(?:₹|rs\.?\s*|inr\s*)?\d[\d,]*(?:\.\d+)?/gi, " ").replace(/[,·|\-–]+\s*$/, "").replace(/\s+/g, " ").trim() || "My product";
      const [a, b] = nums; const price = a && b ? Math.min(a, b) : a || null, was = a && b && a !== b ? Math.max(a, b) : null;
      const np = { ...s.product, name: shortName(name), price, was };
      setProduct(np);
      afterProduct(np, s.brand, s.about);
      return;
    }
    if (!hasProduct && mode === "photo") { pendingShot.current = text; say({ role: "bot", kind: "text", text: "Add your product photo first: tap 📎, paste it here (Ctrl+V), or drop it on the box. You can add up to 3. I'll shoot it the way you said as soon as it's in." }); return; }
    if (!hasProduct) { say({ role: "bot", kind: "text", text: "Paste your product's link first (like yourbrand.in/products/name), or tap 📎 to upload a photo. Then I'll put it in a proven ad format." }); return; }
    const short = text.split(/\s+/).length <= 4; // "story size", "in hinglish", "whatsapp"
    // Product photos: "listing image, studio lighting, minimal props" works from any mode
    if (mode === "photo" || (mode !== "template" && isPhotoAsk(low) && !/\b(ad|ads|headline|banner|static|sale|offer|discount|% ?off|caption|text on|words on)\b/.test(low))) {
      if (mode !== "photo") { up({ mode: "photo" }); say({ role: "bot", kind: "text", text: "📸 That's a product photo, so I've switched to Product photo mode." }); }
      if (lastShot && /^(download|save|export)\b/.test(low)) { saveImg(lastShot.img, `${s.brand.name}-photo-${lastShot.aspect.replace(":", "x")}.png`); return; }
      if (/^(undo|go back|back|previous( one| version)?)$/.test(low)) { shotBack(); return; }
      if (lastShot && /^(new|fresh|another|different|one more)( (one|take|shot|photo|version))?$/.test(low)) { shoot(lastShot.ask, { fresh: true, aspect: lastShot.aspect, brief: lastShot.brief }); return; }
      shoot(text); return;
    }
    if (mode === "design" && lastDesign && dEngine !== "free-photo") {
      if (/^(download|save|export)\b/.test(low)) { saveImg(lastDesign.img, `${s.brand.name}-ai-${lastDesign.aspect.replace(":", "x")}.png`); return; }
      const sz = /^(1:1|square)( size)?$/.test(low) ? "1:1" : /^(9:16|story|stories|reel|reels)( size)?$/.test(low) ? "9:16" : /^(4:5|portrait|feed)( size)?$/.test(low) ? "4:5" : "";
      if (sz) { runDesign(`Same ad, resized to ${sz}. Re-arrange the layout to fit.`, { aspect: sz as Size, copy: lastDesign.copy }); return; }
      if (/^(new|fresh|another|different) (ad|design|idea|version)$/.test(low)) { runDesign(lastDesign.ask, { fresh: true }); return; }
    }
    if (/^(download|save|export)\b/.test(low)) { download(/all|3|three/.test(low)); say({ role: "bot", kind: "text", text: "Saving it now." }); return; }
    if (/\b(another|different|other|next|more) (one|format|template|idea|option)s?\b|^(next|another)$|^(show me )?formats$/.test(low)) { say({ role: "bot", kind: "picker", stage: s.msgs.some((m) => m.role === "bot" && m.kind === "ad") ? tpl.stage : "all", text: "Pick a format:" }); return; }
    if (short && mode !== "design") {
      const match = templates.find((x) => low.includes(x.name.toLowerCase()) || x.id.split("-").filter((w) => w.length > 3).some((w) => new RegExp(`\\b${w}`).test(low)));
      if (/^(1:1|square)( size)?$/.test(low)) { up({ size: "1:1" }); say({ role: "bot", kind: "text", text: "Switched to square (1:1)." }); return; }
      if (/^(9:16|story|stories|reel|reels)( size)?$/.test(low)) { up({ size: "9:16" }); say({ role: "bot", kind: "text", text: "Switched to story size (9:16). Text stays clear of the Reels buttons." }); return; }
      if (/^(4:5|portrait|feed)( size)?$/.test(low)) { up({ size: "4:5" }); say({ role: "bot", kind: "text", text: "Switched to feed size (4:5)." }); return; }
      if (/^(in )?hinglish$/.test(low)) { setLang("hl", true); return; }
      if (/^(in )?(hindi|हिंदी)$/.test(low)) { setLang("hi", true); return; }
      if (/^(in )?english$/.test(low)) { setLang("en", true); return; }
      if (/^(tofu|mofu|bofu)$/.test(low)) { const st = low as Stage; say({ role: "bot", kind: "picker", stage: st, text: `${st.toUpperCase()}: ${STAGES.find((x) => x.id === st)!.job}` }); return; }
      const inAd = mode === "template" && s.msgs.some((m) => m.role === "bot" && m.kind === "ad");
      if (match && (!inAd || low === match.name.toLowerCase())) { pickTemplate(match.id, false); return; } // mid-edit, "make the headline funnier" is an edit, not a format
    }
    if (/^(undo|go back|back|previous( one| version)?)$/.test(low)) { undoVersion(-1); return; }
    if (mode === "design") {
      const q = quickEditFrom(text), m = lastMade();
      if (m && m.kind === "design" && (q.cta || q.offer) && q.rest.split(" ").filter((w) => w.length > 2).length < 2) { quickOnMade(m, text); return; } // a button or offer: drawn on the same ad, free
      direct(text); return;
    }
    if (mode === "template" && s.msgs.some((m) => m.role === "bot" && m.kind === "ad") && /^(give|give it|give it again|give me|give me it|show|show it|show me|show me it|where|where is it|wheres it|where is my ad|is it done|done|ready|any update|still waiting|hello|kahan|kaha|kahan hai|de do|send|send it|\?+)[\s?!.]*$/i.test(text.trim())) { showLatest(); return; } // asking for it, not a change
    if (mode === "template" && s.msgs.some((m) => m.role === "bot" && m.kind === "ad")) { editAd(text); return; } // any change, same format
    runPlan(text);
  }
  // ── AI design: the whole ad drawn by an image model, words included ──
  const mode: Mode = s.mode || "design";
  const lastIdeasId = [...s.msgs].reverse().find((m) => m.role === "bot" && (m.kind === "ideas" || (m.kind === "comps" && !m.loading)))?.id, lastGridId = lastIdeasId;
  const lastShot = [...s.msgs].reverse().find((m) => m.role === "bot" && m.kind === "shot") as Extract<Msg, { kind: "shot" }> | undefined;
  // ── Product photos: a short request → a full photographer's brief → ONE photo of the real product ──
  // The real logo file on the last photo, where they said: no new picture, the photo itself never changes
  async function logoOnLast(lg: string, at: LogoPos) {
    if (!lastShot) return;
    const base = (lastShot.raw && (await getImage(lastShot.id + ":raw"))) || lastShot.img;
    const img = await stampLogo(base, lg, lastShot.aspect, at, s.logoK || 1).catch(() => "");
    if (!img) { say({ role: "bot", kind: "text", tone: "bad", text: "I couldn't put the logo on this photo. Try the logo as a PNG." }); return; }
    const id = uid(); putImage(id, img); putImage(id + ":raw", base);
    say({ id, role: "bot", kind: "shot", img, aspect: lastShot.aspect, raw: true, brief: lastShot.brief, ask: lastShot.ask, engine: lastShot.engine, text: `Added your logo ${logoPosName[at]}. The photo is the same.` });
  }
  // The last ad or photo made in this chat (what "add my logo" and "add Shop Now" change)
  function lastMade() {
    return [...s.msgs].reverse().find((m) => m.role === "bot" && (m.kind === "ad" || m.kind === "design" || m.kind === "shot")) as Extract<Msg, { kind: "ad" | "design" | "shot" }> | undefined;
  }
  // Their logo (attached just now) on the last ad, where they said (top left if they didn't), plus anything else in
  // the same message ("also add Shop Now and free shipping") done on the same ad. Nothing is redrawn.
  async function logoOnMade(m: Extract<Msg, { kind: "ad" | "design" | "shot" }>, file: string, text: string) {
    say({ role: "user", text: text || "Here's my logo", img: file });
    // their logo exactly as sent: only a plain WHITE background is taken off (a coloured tile is part of the logo)
    const lg = (await edgeIsWhite(file).catch(() => false)) ? await cutFlatBg(file).catch(() => file) : file;
    const at = logoPosFrom(near(text || "", "logo")) || "tl";
    keepLogo(s.brand.site, lg);
    up((x) => ({ brand: { ...x.brand, logo: lg }, showLogo: true, logoAt: at }));
    const q = quickEditFrom(text || "");
    if (m.kind === "ad") { // a template: its logo spot or the corner they named, then the rest as an ordinary change
      const cur = s.extras?.[m.tplId] || {};
      const x = templateById(m.tplId) || tpl;
      const withLogo = { ...data, brand: { ...data.brand, logo: proxied(lg) } };
      const own = shows(renderAd(x, withLogo, m.size || s.size), proxied(lg));
      const corner: Corner = ({ tl: "top-left", tc: "top-left", tr: "top-right", bl: "bottom-left", bc: "bottom-left", br: "bottom-right" } as const)[at];
      const ext: Extras = own ? { ...cur, logo: null } : { ...cur, logo: { corner } };
      up((y) => ({ extras: { ...(y.extras || {}), [m.tplId]: ext } }));
      say({ role: "bot", kind: "ad", tplId: m.tplId, t: m.t, lang: m.lang, size: m.size, photo: m.photo, ex: ext, text: `Added your logo ${logoPosName[at]}.` });
      // the rest of their words ("also add Shop Now and 20% off") change that same ad next, once the logo is in
      if (q.cta || q.offer || q.rest) pendingEdit.current = text.replace(/\b(add |put |place )?(my )?logo( (in|on|at) (the )?(top|bottom)( (left|right|centre|center))?( corner)?)?\b/gi, " ").replace(/^\s*(also|and)\b/i, "").replace(/\s+/g, " ").trim() || text;
      return;
    }
    await quickOnMade(m, text || "", { logo: lg, at });
  }
  // A logo, a Shop Now button or an offer line on the last AI ad or photo, drawn in code on the same picture (free,
  // exact, nothing else changes). Anything else they asked for in the same words goes to the AI as an edit of it.
  async function quickOnMade(m: Extract<Msg, { kind: "design" | "shot" }>, text: string, logo?: { logo: string; at: LogoPos }) {
    const q = quickEditFrom(text);
    let img = (m.kind === "shot" && m.raw && (await getImage(m.id + ":raw"))) || m.img;
    try {
      if (logo) img = await stampLogo(img, logo.logo, m.aspect, logo.at, s.logoK || 1);
      if (q.cta || q.offer) img = await drawQuickEdit(img, { cta: q.cta, offer: q.offer, color: s.brand.primary, ink: "#fff" });
    } catch { say({ role: "bot", kind: "text", tone: "bad", text: "I couldn't change this picture. Try again." }); return; }
    const id = uid(); putImage(id, img);
    const did = [logo ? `your logo ${logoPosName[logo.at]}` : "", q.cta ? `a “${q.cta}” button` : "", q.offer ? `“${q.offer}”` : ""].filter(Boolean);
    const line = did.length ? `Added ${did.join(", ").replace(/, ([^,]*)$/, " and $1")}.` : "Done.";
    if (m.kind === "design") say({ id, role: "bot", kind: "design", img, aspect: m.aspect, copy: m.copy, ask: m.ask, engine: m.engine, text: line });
    else say({ id, role: "bot", kind: "shot", img, aspect: m.aspect, brief: m.brief, ask: m.ask, engine: m.engine, text: line });
    if (q.rest.split(" ").filter((w) => w.length > 2).length >= 2 && m.kind === "design") direct(text); // more than a button/offer/logo: a real edit too
  }
  async function shoot(ask: string, o: { fresh?: boolean; aspect?: Size; brief?: string; imgs?: string[]; logo?: { img: string; at: LogoPos } } = {}) {
    const main = o.imgs?.[0] || s.product.image, extra = o.imgs ? o.imgs.slice(1) : s.pics || [];
    if (!main) { say({ role: "bot", kind: "text", text: "I need your product photo first. Paste the product link or tap 📎 to upload it." }); return; }
    // "make it 1:1" / "square": the same photo in a new size, free (no new AI photo, the model doesn't change)
    const onlySize = sizeOnly(ask);
    if (onlySize && lastShot && !o.imgs) { if (onlySize !== lastShot.aspect) resizeShot(lastShot, onlySize); else say({ role: "bot", kind: "text", text: `It's already ${onlySize}.` }); return; }
    // "add my logo top left" on the last photo, with their logo already known: pasted in code, the photo doesn't change
    if (!o.imgs && !o.fresh && lastShot && s.brand.logo && /\b(add|put|place|show|include|stick)\b[^.]{0,30}\blogo\b/i.test(ask) && !/\b(remove|no|without|hide)\b/i.test(ask)) {
      const at = logoPosFrom(near(ask, "logo")) || "tl";
      up({ showLogo: true, logoAt: at });
      await logoOnLast(logos[s.brand.logo] || s.brand.logo, at);
      return;
    }
    // "warmer light", "brighter", "more contrast": done right here on the same photo, free and instant, no AI
    const tw = !o.imgs && !o.fresh && lastShot ? lightTweak(ask) : null;
    if (tw && lastShot) {
      const base = (lastShot.raw && (await getImage(lastShot.id + ":raw"))) || lastShot.img;
      const raw = await applyTweak(base, tw).catch(() => "");
      if (raw) {
        const at = s.showLogo ? s.logoAt : undefined, id = uid();
        const img = lastShot.raw && at && s.brand.logo ? await stampLogo(raw, s.brand.logo, lastShot.aspect, at, s.logoK || 1) : raw;
        if (img !== raw) putImage(id + ":raw", raw);
        putImage(id, img);
        track("edit", { type: "light", free: true });
        say({ ...lastShot, id, img, raw: img !== raw, text: `Made it ${tw.label}. Same photo. Want the light itself reshot instead? Say “relight it warmer”.` });
        return;
      }
    }
    // Their logo: once they've asked for it somewhere, every photo in this chat gets the real file in that spot
    const logoImg = o.logo?.img || s.brand.logo || "";
    let logoAt: LogoPos | undefined = o.logo?.at || (s.showLogo ? s.logoAt : undefined);
    let logoK = s.logoK || 1;
    const li = logoImg ? logoIntent(ask) : null;
    if (li) {
      logoAt = li.remove ? undefined : li.pos || logoAt || "tl";
      if (li.size) logoK = Math.max(0.5, Math.min(2.6, logoK * li.size));
      if (logoAt !== s.logoAt || logoK !== (s.logoK || 1)) up({ logoAt, logoK, showLogo: true });
      // only about the logo ("keep the logo top left", "move it to the right"): redo the last photo for free, no AI
      if (li.only && lastShot) {
        const raw = lastShot.raw ? await getImage(lastShot.id + ":raw") : null;
        if (raw) {
          const img = logoAt ? await stampLogo(raw, logoImg, lastShot.aspect, logoAt, logoK) : raw;
          const id = uid(); putImage(id, img); putImage(id + ":raw", raw);
          say({ ...lastShot, id, img, raw: true, text: logoAt ? `${li.size ? (li.size > 1 ? "Made your logo bigger" : "Made your logo smaller") : "Your logo is " + logoPosName[logoAt] + " now"}, exactly as you uploaded it. It stays like this on every new photo. (free)` : "Removed the logo. (free)" });
          return;
        }
        if (logoAt) ask = "Remove any logo or brand name that was added to the background or pasted onto the product (keep the product's own printed details exactly). Keep everything else the same.";
      }
    }
    setBusy("photo");
    const th = say({ role: "bot", kind: "thinking", text: "Reading your request…" });
    const prev = o.fresh ? null : lastShot || null;
    const color = s.brand.primary;
    const fkey = main.length > 200 ? main.slice(-120) + main.length : main;
    let plan: ShotPlan;
    if (o.brief) plan = { action: "shoot", reply: "Another take on the same shot.", brief: o.brief, change: "", aspect: "keep" };
    else {
      try {
        const r = await fetch("/api/shot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ step: "plan", ask, product: s.product.name, brand: s.brand.name, about: s.about, prev: prev?.brief || "", brandColor: color, facts: facts.current[fkey] || null, image: await shrink(proxied(main), 512, 0.85).catch(() => "") }) });
        const j = await r.json();
        if (!r.ok || !j.plan) throw new Error();
        plan = j.plan;
        if (j.facts) facts.current[fkey] = j.facts; // what the product is: read once per photo, reused for every shot of it
        // No AI key on the server: let the free Puter AI read it (falls back to the rules)
        if (j.by === "rules" && pEngine.startsWith("puter")) {
          const raw = await puterJson(shotPlanPrompt({ ask, product: s.product.name || "the product", brand: s.brand.name, about: s.about, hasPhoto: true, prev: prev?.brief || "", brandColor: color, facts: facts.current[fkey] })).catch(() => null);
          if (raw) plan = cleanShotPlan(raw, ask, !!prev, color);
        }
      } catch { plan = localShotPlan(ask, !!prev, color); }
    }
    if (plan.action === "chat") { unsay(th); setBusy(""); say({ role: "bot", kind: "text", text: plan.reply || "Tell me the shot you want." }); return; }
    const askedSize = sizeFrom(ask);
    const aspect: Size = o.aspect || askedSize || (plan.aspect !== "keep" && !prev ? (SIZE_WORDS.test(ask) ? plan.aspect : "1:1") : prev?.aspect || "1:1");
    const edit = plan.action === "edit" && !!prev;
    unsay(th);
    let eng = pEngine;
    const wantsPaid = /\b(gpt|chatgpt|best quality|high quality|hd|premium)\b/i.test(ask);
    // Edits stay on the model they picked (a free engine lost the product on edits); "free" in the ask still uses one
    if (edit && !wantsPaid && /\b(free|no credits?)\b/i.test(ask) && !pEngine.startsWith("puter") && pEngine !== "cloudflare" && !PEOPLE_RE.test(ask)) {
      const free = info?.photo || [];
      if (free.includes("puter-gemini") && (await puterReady())) eng = "puter-gemini";
      else if (free.includes("cloudflare")) eng = "cloudflare";
      else if (free.includes("puter-gemini")) eng = "puter-gemini";
    }
    // "use GPT" / "best quality": GPT Image on their key, when FLUX is the default
    if (wantsPaid && eng === "cloudflare" && (info?.photo || []).includes("openai")) eng = "openai";
    setWaitZ(aspect); const th2 = say({ role: "bot", kind: "thinking", text: `${plan.reply || "Shooting…"} (15-40 seconds)` });
    try {
      // FLUX: the clearest photo of the product alone, cropped to it (no box, gift or words beside it)
      const ref = eng === "cloudflare" && !edit ? await productRef(o.imgs ? [main] : [main, ...s.images], s.product.name || "the product", 640) : await shrink(proxied(main), eng === "cloudflare" ? 500 : 1280, 0.92);
      const more = await Promise.all(extra.slice(0, 2).map((x) => shrink(proxied(x), eng === "cloudflare" ? 500 : 1024, 0.9)));
      const prevSrc = edit && prev ? (prev.raw ? (await getImage(prev.id + ":raw")) || prev.img : prev.img) : ""; // change the clean copy, then add the logo again
      const prevImg = prevSrc ? await shrink(prevSrc, eng === "cloudflare" ? 500 : 1280, 0.9) : "";
      const body = { ask, brief: plan.brief, product: s.product.name || "the product", brand: s.brand.name, change: plan.change, facts: facts.current[fkey] || null, about: s.about, logoSpace: logoAt ? logoPosName[logoAt] : "" };
      let img: string;
      if (eng.startsWith("puter")) img = await puterPhoto(eng, shotImagePrompt({ ...body, aspect, edit: !!prevImg, refs: 1 + more.length }), [...(prevImg ? [prevImg] : []), ref, ...more], aspect);
      else {
        // FLUX is cheap, so a new photo that drifted from their product is made again (up to 3 tries, best kept)
        const tries = eng === "cloudflare" && !prevImg ? 3 : 1;
        let bestImg = "", bestScore = -1;
        for (let a = 0; a < tries; a++) {
          if (a) setThinking(th2, `Making it truer to your product (try ${a + 1} of ${tries})…`);
          const r = await fetch("/api/shot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ step: "image", ...body, engine: eng, aspect, image: ref, images: eng === "cloudflare" && !prevImg ? [] : more, prevImage: prevImg }) });
          const j = await r.json().catch(() => ({ error: "The server didn't answer. Try again." }));
          if (!r.ok || !j.image) { if (bestImg) break; throw new Error(j.error || "No photo came back."); }
          if (tries === 1) { bestImg = j.image; break; }
          const same = await sameProduct(ref, j.image, await objectGrid(j.image).catch(() => null));
          const sc = same ? same.score : 7;
          if (sc > bestScore) { bestScore = sc; bestImg = j.image; }
          if (!same || sc >= 8) break;
        }
        img = bestImg;
      }
      unsay(th2);
      const id = uid();
      const raw = img;
      if (logoAt && logoImg) { img = await stampLogo(raw, logoImg, aspect, logoAt, logoK); putImage(id + ":raw", raw); }
      putImage(id, img);
      photos.current = [img, ...photos.current];
      track("generate_image", { engine: eng, edit: !!edit, free: eng.startsWith("puter") || eng === "cloudflare", size: aspect });
      say({ id, role: "bot", kind: "shot", img, aspect, raw: !!(logoAt && logoImg), brief: plan.brief, ask: edit ? prev!.ask : ask, engine: eng, text: edit ? "Done. Tell me what else to change." : "Here's your photo. Ask for any change, like “warmer light” or “add a marble surface”." });
    } catch (e) { unsay(th2); say({ role: "bot", kind: "text", tone: "bad", text: (e as Error).message }); }
    setBusy("");
  }
  // A product photo in another size, free: the background is continued (Cloudflare), the photo itself isn't redrawn,
  // so the model, the product and the logo stay exactly the same
  async function resizeShot(m: Extract<Msg, { kind: "shot" }>, z: Size) {
    if (busy) return;
    setBusy("photo");
    setWaitZ(z); const th = say({ role: "bot", kind: "thinking", text: `Making it ${z}…` });
    try {
      // always work from the ORIGINAL photo (not a resized copy), and its own size gives it straight back
      const o0 = (m.src && (s.msgs.find((x) => x.id === m.src && x.role === "bot" && x.kind === "shot") as typeof m | undefined)) || m;
      if (o0.aspect === z && o0 !== m) {
        const id = uid(); putImage(id, o0.img);
        if (o0.raw) { const r = await getImage(o0.id + ":raw"); if (r) putImage(id + ":raw", r); }
        unsay(th); say({ ...o0, id, text: `Back to the original ${z} photo, exactly as it was.` }); setBusy(""); return;
      }
      m = { ...m, ...{ id: o0.id, img: o0.img, raw: o0.raw, aspect: o0.aspect } };
      const base = (m.raw && (await getImage(m.id + ":raw"))) || m.img;
      let img = "", extended = false, cropped = false;
      // 1. crop around the product (free, the photo isn't redrawn, full quality)
      try {
        const r = await fetch("/api/design/box", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: await shrink(base, 768, 0.85) }) });
        const j = await r.json().catch(() => ({}));
        // no box = we can't tell what would be cut, so don't crop (extend instead)
        const c = j.box ? await cropTo(base, z, j.box) : null;
        if (c) { img = c; cropped = true; }
      } catch { /* next */ }
      // 2. the product wouldn't fit: extend the background (free Cloudflare), only if it really painted it
      if (!img) img = await extendFree(base, z).then((x) => { extended = !!x; return x; });
      if (!img) img = await refit(base, z);
      const id = uid(), raw = img;
      const at = s.showLogo ? s.logoAt : undefined;
      if (m.raw && at && s.brand.logo) { img = await stampLogo(raw, s.brand.logo, z, at, s.logoK || 1); putImage(id + ":raw", raw); }
      putImage(id, img); unsay(th);
      track("resize", { what: "photo", to: z, how: cropped ? "crop" : extended ? "extend" : "fit" });
      say({ ...m, id, img, aspect: z, src: o0.id, raw: !!(m.raw && at && s.brand.logo), text: `Here it is in ${z}: ${cropped ? "the same photo, cropped around your product" : extended ? "the same photo with the background extended" : "the same photo on a matching background"}. Want it reshot for ${z} instead? Say “reshoot it in ${z}”.` });
    } catch { unsay(th); say({ role: "bot", kind: "text", tone: "bad", text: "Couldn't resize this one. Try again." }); }
    setBusy("");
  }
  // The background continued to a new size by the free Cloudflare engine; "" if it failed or just copied the edges
  async function extendFree(src: string, z: Size): Promise<string> {
    try {
      const frame = await extendFrame(src, z);
      const r = await fetch("/api/design/extend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: frame, aspect: z }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.image || !(await extendLooksReal(j.image, frame, src, z))) return "";
      return await extendCompose(j.image, src, z);
    } catch { return ""; }
  }
  // Ready-made scenes: each picked scene becomes one photo of their product, one after another
  async function runScenes(list: Scene[]) {
    setScenesOpen(false); setScenePick([]);
    if (!list.length) return;
    const flux = (info?.photo || []).includes("cloudflare");
    // With FLUX on, the free prop and listing looks are shot by FLUX too: nothing is a cut-out pasted on a backdrop
    const ai = flux ? list : list.filter((x) => !isFree(x.id)), free = flux ? [] : list.filter((x) => isFree(x.id));
    track("scene_pick", { scenes: list.map((x) => x.id).join(","), count: list.length, way: ai.length ? sceneWay : "listing", mix: sceneMix && ai.length === 2 });
    if (mode !== "photo") up({ mode: "photo" });
    const asks = sceneMix && ai.length === 2
      ? [{ name: `${ai[0].name} + ${ai[1].name}`, ask: mixAsk(ai[0], ai[1], sceneCol[ai[0].id], sceneCol[ai[1].id]) }]
      : ai.map((sc) => ({ name: sc.name + (sceneCol[sc.id] ? ` (${sceneCol[sc.id]})` : ""), ask: isFree(sc.id) ? `Scene: ${sc.name}${sceneCol[sc.id] ? `, ${sceneCol[sc.id].replace(/^colour /, "")} colour` : ""}. A premium listing photo of the product in this setting, styled like a top Indian D2C brand's product page.` : sceneAsk(sc, sceneCol[sc.id]) }));
    if (att.length && asks.length) { send(asks[0].ask); return; } // photos waiting in the box: they go with the first scene
    if (!s.product.image) { say({ role: "bot", kind: "text", text: "Upload your product image or paste its link to start." }); return; }
    for (const f of free) {
      if (f.id.startsWith("pp-")) { const cn = sceneCol[f.id] || f.colors?.[0] || ""; say({ role: "user", text: `Scene: ${f.name}${cn ? ` (${cn.replace(/^colour /, "brand ")})` : ""}` }); await propShot(f.id.slice(3), cn); }
      else { say({ role: "user", text: `Listing look: ${f.name}` }); await listingShot(f.id.slice(3)); }
    }
    for (const a of asks) {
      say({ role: "user", text: `Scene: ${a.name}` });
      if (sceneWay === "place" && !flux) await placeShot(a.ask, a.name); else await shoot(a.ask, { fresh: true });
    }
  }
  // A free prop scene: the backdrop painted here in their colour, the props drawn once in code (behind and in front),
  // their real product cut out and stood between them with its shadow
  async function propShot(id: string, colour: string) {
    const sc = propById(id); if (!sc) return;
    const aspect: Size = s.size === "9:16" ? "9:16" : s.size === "4:5" ? "4:5" : "1:1", z = listingSize(aspect), geo = PROP_GEO[z];
    const hex = /#[0-9a-f]{6}/i.exec(colour)?.[0] || sc.colors.find((c) => c[0] === colour)?.[1] || sc.colors[0][1];
    setBusy("photo");
    const th = say({ role: "bot", kind: "thinking", text: `Setting your product in the ${sc.name} scene…` });
    try {
      const cut = (await cutProduct(proxied(s.product.image)))?.product || cuts[s.product.image] || (await cutout(proxied(s.product.image))) || "";
      if (!cut) throw new Error("I couldn't cut your product out of this photo. Try a photo with a plain background.");
      const load = (u: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
      const [W, H] = DIMS[aspect];
      const [back, front] = await Promise.all([load(`/statics/props/${id}-${z}-back.webp`), load(`/statics/props/${id}-${z}-front.webp`)]);
      const bg = paintBackdrop(hex, W, H, z, sc.window); bg.getContext("2d")!.drawImage(back, 0, 0, W, H);
      const stood = await standOn(bg.toDataURL("image/jpeg", 0.95), cut, { foot: geo.foot, maxW: 0.6, maxH: aspect === "1:1" ? 0.6 : 0.5 });
      const fin = document.createElement("canvas"); fin.width = W; fin.height = H; const fx = fin.getContext("2d")!;
      fx.drawImage(await load(stood), 0, 0); fx.drawImage(front, 0, 0, W, H);
      let img = fin.toDataURL("image/jpeg", 0.93);
      const sid = uid(), raw = img;
      const at = s.showLogo ? s.logoAt : undefined;
      if (at && s.brand.logo) { img = await stampLogo(raw, s.brand.logo, aspect, at, s.logoK || 1); putImage(sid + ":raw", raw); }
      putImage(sid, img);
      photos.current = [img, ...photos.current];
      unsay(th);
      track("generate_image", { engine: "props", way: "props", look: id, size: aspect });
      say({ id: sid, role: "bot", kind: "shot", img, aspect, raw: img !== raw, brief: `Scene: ${sc.name}`, ask: `Scene: ${sc.name}`, engine: "props", text: `Your real product in the ${sc.name} scene.` });
    } catch (e) { unsay(th); say({ role: "bot", kind: "text", tone: "bad", text: (e as Error).message }); }
    setBusy("");
  }
  // The free listing look: a ready backdrop from the site, their real product cut out and stood on it, made here
  async function listingShot(id: string) {
    const lk = listingById(id); if (!lk) return;
    const aspect: Size = s.size === "9:16" ? "9:16" : s.size === "4:5" ? "4:5" : "1:1", z = listingSize(aspect), mt = lk.meta[z];
    setBusy("photo");
    const th = say({ role: "bot", kind: "thinking", text: `Placing your product in the ${lk.name} look…` });
    try {
      const cut = (await cutProduct(proxied(s.product.image)))?.product || cuts[s.product.image] || (await cutout(proxied(s.product.image))) || "";
      if (!cut) throw new Error("I couldn't cut your product out of this photo. Try a photo with a plain background.");
      let img = await standOn(`/statics/listing/${id}-${z}.webp`, cut, { glossy: mt.reflect, foot: mt.foot, maxW: mt.maxW || 0.7, maxH: mt.maxW ? (aspect === "1:1" ? 0.56 : 0.48) : aspect === "1:1" ? 0.6 : 0.52 });
      const sid = uid(), raw = img;
      const at = s.showLogo ? s.logoAt : undefined;
      if (at && s.brand.logo) { img = await stampLogo(raw, s.brand.logo, aspect, at, s.logoK || 1); putImage(sid + ":raw", raw); }
      putImage(sid, img);
      photos.current = [img, ...photos.current];
      unsay(th);
      track("generate_image", { engine: "listing", way: "listing", look: id, size: aspect });
      say({ id: sid, role: "bot", kind: "shot", img, aspect, raw: img !== raw, brief: `Listing look: ${lk.name}`, ask: `Listing look: ${lk.name}`, engine: "listing", text: `Your real product in the ${lk.name} look.` });
    } catch (e) { unsay(th); say({ role: "bot", kind: "text", tone: "bad", text: (e as Error).message }); }
    setBusy("");
  }
  // The cheaper way: the AI draws only the EMPTY scene (low quality, about a quarter of a full shoot), and their real
  // product cut-out is placed on it here, with a contact shadow. The product is never redrawn, and the same scene is
  // saved in this browser, so the next product in it costs nothing.
  async function placeShot(ask: string, name: string) {
    const aspect: Size = s.size === "9:16" ? "9:16" : s.size === "4:5" ? "4:5" : "1:1";
    const eng = pEngine || "puter-gemini";
    setBusy("photo");
    const th = say({ role: "bot", kind: "thinking", text: `Setting up the ${name} scene for your real product… (15-40 seconds)` });
    try {
      const key = "bd:" + eng + ":" + aspect + ":" + hashStr(ask);
      let bd = await getImage(key), reused = !!bd;
      if (!bd) {
        if (eng.startsWith("puter")) bd = await puterPhoto(eng, backdropPrompt(ask), null, aspect);
        else {
          const r = await fetch("/api/backdrop", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ engine: eng, aspect, scene: ask }) });
          const j = await r.json().catch(() => ({ error: "The server didn't answer. Try again." }));
          if (!r.ok || !j.image) throw new Error(j.error || "No scene came back.");
          bd = j.image as string;
        }
        putImage(key, bd!);
      }
      const cut = (await cutProduct(proxied(s.product.image)))?.product || cuts[s.product.image] || (await cutout(proxied(s.product.image))) || "";
      if (!cut) throw new Error("I couldn't cut your product out of this photo. Try a cleaner photo, or switch the scene to Full AI shoot.");
      let img = await standOn(bd!, cut, { glossy: /satin|silk|marble|glass|mirror|water|ripple|wet|acrylic|gloss|lacquer|plinth/i.test(ask), soft: sceneSoft });
      const id = uid(), raw = img;
      const at = s.showLogo ? s.logoAt : undefined;
      if (at && s.brand.logo) { img = await stampLogo(raw, s.brand.logo, aspect, at, s.logoK || 1); putImage(id + ":raw", raw); }
      putImage(id, img);
      photos.current = [img, ...photos.current];
      unsay(th);
      track("generate_image", { engine: eng, way: "place", reused, size: aspect });
      say({ id, role: "bot", kind: "shot", img, aspect, raw: img !== raw, brief: ask, ask, engine: eng, text: reused ? `Your real product in the ${name} scene. I reused the scene you already made.` : `Your real product in the ${name} scene, exactly as it is. The scene is saved for your next product. For a truer photo, open Scenes and pick “Real photo shoot”.` });
    } catch (e) { unsay(th); say({ role: "bot", kind: "text", tone: "bad", text: (e as Error).message }); }
    setBusy("");
  }
  // what kind of product this is, to show the scenes that suit it first
  const sceneCat = (() => { const f = Object.values(facts.current).pop(); return f?.category || matchRecipe(`${s.product.name} ${s.about}`)?.id || ""; })();
  function shotBack() {
    const list = s.msgs.filter((m) => m.role === "bot" && m.kind === "shot") as Extract<Msg, { kind: "shot" }>[];
    const t = list[list.length - 2];
    if (!t) { say({ role: "bot", kind: "text", text: "There's no earlier photo yet." }); return; }
    const id = uid();
    if (t.raw) getImage(t.id + ":raw").then((r) => { if (r) putImage(id + ":raw", r); });
    say({ ...t, id, text: "Back to the earlier photo. Keep going from here." });
  }
  // Put a product photo into an ad (Templates mode, the photo-hero format)
  function photoToAd(img: string) {
    const hero = templateById("photo-hero")!;
    up({ photo: img, tplId: hero.id, mode: "template" });
    say({ role: "user", text: "Make an ad with this photo" });
    writeCopy("", s.lang, { tpl: hero });
  }
  const lastDesign = [...s.msgs].reverse().find((m) => m.role === "bot" && m.kind === "design") as Extract<Msg, { kind: "design" }> | undefined;
  async function runDesign(ask: string, o: { aspect?: Size; fresh?: boolean; copy?: DesignCopy } = {}) {
    if (!s.product.image) { say({ role: "bot", kind: "text", text: "I need your product photo first. Paste the product link or tap 📎." }); return; }
    if ((dEngine || "") === "free-photo") return direct(ask, { fresh: o.fresh });
    const onlySize = sizeOnly(ask);
    if (onlySize && lastDesign && !o.fresh && !o.aspect) { if (onlySize !== lastDesign.aspect) resizeDesign(lastDesign, onlySize); else say({ role: "bot", kind: "text", text: `It's already ${onlySize}.` }); return; }
    const prev = o.fresh ? undefined : lastDesign;
    const aspect = o.aspect || prev?.aspect || (s.size === "4:5" ? "1:1" : s.size);
    const eng = dEngine || "puter-openai";
    setBusy("design"); setDEdit(null);
    setWaitZ(aspect); const th = say({ role: "bot", kind: "thinking", text: prev ? "Changing your ad… (20-60 seconds)" : "Designing your ad: writing the words, then drawing it… (20-60 seconds)" });
    const base = { ask, lang: s.lang, product: { name: s.product.name || "the product", price: withPrice(s.product).price, was: withPrice(s.product).was, about: s.about }, brand: { name: s.brand.name, primary: s.brand.primary, second: s.brand.second, ink: s.brand.ink, paper: s.brand.paper } };
    try {
      // 1. the words + scene (free Gemini text on the server, or Puter's free chat)
      let copy: DesignCopy | null = o.copy || null;
      if (!copy) {
        if (info?.copy) {
          const r = await fetch("/api/design", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ step: "copy", ...base, prev: prev?.copy }) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(j.error || "Couldn't write the words. Try again.");
          copy = j.copy;
        } else copy = (await puterJson(designCopyPrompt({ ...base, prev: prev?.copy }))) as DesignCopy | null;
        if (!copy) throw new Error("Couldn't write the words. Try again.");
      }
      // 2. the finished image (one per request)
      const ref = await shrink(proxied(s.product.image), 1024, 0.92);
      const prevImg = prev?.img || "";
      let img: string;
      if (eng.startsWith("puter")) {
        img = await puterPhoto(eng, designPrompt({ copy, product: base.product, brand: base.brand, aspect, edit: !!prevImg, ask, logo: hasLogoFile }), prevImg ? [prevImg, ref] : ref, aspect);
      } else {
        const r = await fetch("/api/design", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ step: "image", ...base, engine: eng, aspect, image: ref, copy, edit: !!prevImg, logo: hasLogoFile, prevImage: prevImg ? await shrink(prevImg, 1024, 0.9) : "" }) });
        const j = await r.json().catch(() => ({ error: "The server didn't answer. Try again." }));
        if (!r.ok || !j.image) throw new Error(j.error || "No image came back.");
        img = j.image;
      }
      unsay(th);
      if (hasLogoFile) img = await stampLogo(img, s.brand.logo!, aspect); // the real logo, exact colours
      const id = uid();
      putImage(id, img);
      track("generate_ad", { engine: eng, edit: !!prev, size: aspect });
      say({ id, role: "bot", kind: "design", img, aspect, copy, ask, engine: eng, text: prev ? "Here's the new version. Tell me what else to change." : "Here's your ad. Tell me what to change: the words, the scene, the colours, the size." });
      if (!hasLogoFile && !logoAsked.current) { logoAsked.current = true; say({ role: "bot", kind: "text", text: "I left the top-left corner free for your logo. Upload it once and I'll paste the real file there on every ad.", chips: [UP_LOGO] }); }
    } catch (e) { unsay(th); say({ role: "bot", kind: "text", tone: "bad", text: (e as Error).message }); }
    setBusy("");
  }
  // ── the director: every message in AI design mode goes through here ──
  const heroT = (c: DesignCopy) => ({ headline: c.headline, sub: c.sub, cta: c.cta, badge: c.badge, _scene: c.scene, _style: c.style, _layout: JSON.stringify(c.layout || {}) });
  const heroCopy = (t?: Words): DesignCopy | null => {
    if (!t) return null;
    let layout; try { layout = JSON.parse(t._layout || "null") || undefined; } catch { layout = undefined; }
    return { headline: t.headline || "", sub: t.sub || "", cta: t.cta || "", badge: t.badge || "", scene: t._scene || "", style: t._style || "", layout };
  };
  const paidEngine = () => !!dEngine && dEngine !== "free-photo";
  const hasLogoFile = !!(s.showLogo && s.brand.logo); // AI ads leave the corner empty and get the real logo stamped on
  // A new size for an AI ad without redrawing it (free): the same picture, reframed
  async function resizeDesign(m: Extract<Msg, { kind: "design" }>, z: Size) {
    if (busy) return;
    setBusy("design");
    setWaitZ(z); const th = say({ role: "bot", kind: "thinking", text: `Extending your ad to ${z}…` });
    try {
      const o0 = (m.src && (s.msgs.find((x) => x.id === m.src && x.role === "bot" && x.kind === "design") as typeof m | undefined)) || m;
      if (o0.aspect === z && o0 !== m) { const id = uid(); putImage(id, o0.img); unsay(th); say({ ...o0, id, text: `Back to the original ${z} ad, exactly as it was.` }); setBusy(""); return; }
      m = o0;
      // the free Cloudflare engine continues the background to the new shape; your ad itself is never redrawn
      let img = "", extended = false;
      img = await extendFree(m.img, z); extended = !!img;
      if (!img) img = await refit(m.img, z);
      unsay(th);
      const id = uid(); putImage(id, img); up({ size: z });
      track("resize", { what: "ad", to: z, how: extended ? "extend" : "fit" });
      say({ id, role: "bot", kind: "design", src: m.id, img, aspect: z, copy: m.copy, ask: m.ask, engine: m.engine, text: extended ? `Here it is in ${z}. The background was extended to fill the new size; every word, price and product stayed exactly the same.` : `Here it is in ${z}. Want a full redesign made for ${z} instead? Say “redraw it for ${z}”.` });
    } catch { unsay(th); say({ role: "bot", kind: "text", tone: "bad", text: "Couldn't resize this one. Try again." }); }
    setBusy("");
  }
  // The same ad re-arranged for a new size by the image AI (keeps every word and the product)
  async function relayout(m: Extract<Msg, { kind: "design" }>, z: Size) {
    if (busy) return;
    setBusy("design");
    setWaitZ(z); const th = say({ role: "bot", kind: "thinking", text: `Re-laying out your ad for ${z}…` });
    try {
      const ad = await shrink(m.img, 1280, 0.92);
      let img = "";
      if (dEngine.startsWith("puter")) {
        const { relayoutPrompt } = await import("@/lib/templates/relayout");
        img = await puterPhoto(dEngine, relayoutPrompt(z), [ad], z);
      } else {
        const r = await fetch("/api/design", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ step: "relayout", adImage: ad, aspect: z, engine: dEngine }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.image) throw new Error(j.error || "The image engine didn't answer.");
        img = j.image;
      }
      unsay(th);
      const id = uid(); putImage(id, img); up({ size: z });
      say({ id, role: "bot", kind: "design", img, aspect: z, copy: m.copy, ask: m.ask, engine: dEngine, text: `Here's the ${z} layout. Check the words and price before you post.` });
    } catch (e) { unsay(th); say({ role: "bot", kind: "text", tone: "bad", text: "Couldn't redesign it: " + (e as Error).message }); }
    setBusy("");
  }
  async function direct(ask: string, o: { fresh?: boolean; refImage?: string; single?: boolean; tplRef?: boolean; extra?: string } = {}) {
    if (!s.product.image) { say({ role: "bot", kind: "text", text: "I need your product photo first. Paste the product link or tap 📎." }); return; }
    const paid = paidEngine();
    const prev: DesignCopy | null = o.fresh ? null : paid ? lastDesign?.copy || null : tpl.id === "photo-hero" ? heroCopy(s.words["photo-hero"]) : null;
    const versions = s.msgs.filter((m) => m.role === "bot" && (paid ? m.kind === "design" : m.kind === "ad" && m.tplId === "photo-hero")).length;
    setBusy("design");
    const th = say({ role: "bot", kind: "thinking", text: o.refImage ? "Reading the reference ad…" : "On it…" });
    const input = {
      ask, lang: s.lang, engine: paid ? "paid" as const : "free" as const,
      product: { name: s.product.name || "the product", price: withPrice(s.product).price, was: withPrice(s.product).was, about: s.about },
      brand: { name: s.brand.name, primary: s.brand.primary, second: s.brand.second, ink: s.brand.ink, paper: s.brand.paper, site: s.brand.site },
      prev, versions, size: s.size, hasRef: !!o.refImage,
    };
    let plan: DirectorPlan;
    try {
      if (info?.copy) {
        const r = await fetch("/api/design", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ step: "plan", ...input, refImage: o.refImage ? await shrink(o.refImage, 1024, 0.9) : "" }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "The AI didn't answer. Try again.");
        plan = j.plan;
      } else {
        const raw = await puterJson(directorPrompt(input));
        if (!raw) throw new Error("The AI didn't answer. Try again.");
        plan = cleanPlan(raw, prev);
      }
    } catch (e) { unsay(th); setBusy(""); say({ role: "bot", kind: "text", tone: "bad", text: (e as Error).message }); return; }
    unsay(th);
    const a = plan.action;
    // answers that don't change the ad
    if (a === "decline" || a === "chat" || a === "explain" || a === "help") {
      setBusy("");
      say({ role: "bot", kind: "text", text: plan.reply || "Tell me what to change.", ...(plan.options.length ? { chips: plan.options } : {}) });
      return;
    }
    if (a === "headlines") { setBusy(""); say({ role: "bot", kind: "text", text: plan.reply || "Pick one:", chips: plan.options.map((x) => USE_HL + "“" + x + "”") }); return; }
    if (a === "caption") {
      setBusy("");
      const c = plan.caption;
      say({ role: "bot", kind: "text", text: `${plan.reply || "Here's the copy for Ads Manager:"}\n\n**Primary text:** ${c.primary}\n\n**Headline:** ${c.headline}\n\n**Description:** ${c.description}` });
      return;
    }
    if (a === "undo" || a === "version") { setBusy(""); undoVersion(a === "undo" ? -1 : plan.version || -1); return; }
    if (a === "variations" && !o.single) {
      setBusy("");
      const n = Math.max(2, Math.min(3, plan.count || 3));
      if (plan.reply) say({ role: "bot", kind: "text", text: plan.reply });
      for (let k = 0; k < n; k++) await direct(`Make a brand-new ad (option ${k + 1} of ${n}) with a clearly different headline and scene. Angle: ${ANGLES[k]}. Keep the theme of this request: ${ask}`, { fresh: true, single: true });
      return;
    }
    // make / edit: apply the plan
    const copy = plan.copy;
    // Only the size changed on a paid AI ad: reframe it for free (say "redraw" to pay for a full redesign)
    const old = lastDesign?.copy;
    if (paid && a === "edit" && !o.fresh && old && lastDesign?.img && plan.size !== "keep" && plan.size !== lastDesign.aspect && !plan.reshoot && copy.headline === old.headline && copy.scene === old.scene && !/\b(redraw|redesign|regenerate|new version)\b/i.test(ask)) {
      setBusy(""); await resizeDesign(lastDesign, plan.size as Size); return;
    }
    // Only the words changed on a paid AI ad: swap them in place for free instead of paying to redraw the picture
    if (paid && a === "edit" && !o.fresh && old && lastDesign?.img && !plan.reshoot && copy.scene === old.scene && copy.style === old.style && plan.size === "keep") {
      const swaps = (["headline", "sub", "cta", "badge"] as const).filter((k) => (copy[k] || "") !== (old[k] || "") && copy[k]).map((k) => ({ from: old[k] || "the old words", to: copy[k] }));
      if (swaps.length) {
        setBusy(""); setDEdit(null); setFix({ swaps });
        say({ role: "bot", kind: "text", text: `Changing the words without redrawing your picture…` });
        return;
      }
    }
    const size = plan.size !== "keep" ? (plan.size as Size) : s.size;
    const lang = plan.lang !== "keep" ? (plan.lang as Lang) : s.lang;
    const product = plan.price ? { ...s.product, price: plan.price, was: plan.was || s.product.was } : withPrice(s.product);
    up({ size, lang, product });
    try {
      if (paid) {
        const ref = await shrink(proxied(s.product.image), 1024, 0.92);
        const prevImg = !o.fresh && lastDesign && a === "edit" ? lastDesign.img : "";
        const eng = dEngine;
        const aspect: Size = size;
        let img: string;
        const body = { ask, lang, product: { ...input.product, price: product.price, was: product.was }, brand: input.brand, copy, keep: plan.keep, change: plan.change };
        if (eng.startsWith("puter")) {
          img = await puterPhoto(eng, designPrompt({ ...body, aspect, edit: !!prevImg, hasRef: !!o.refImage, tplRef: !!o.tplRef, extra: o.extra, logo: hasLogoFile }), [...(prevImg ? [prevImg] : []), ref, ...(o.refImage ? [o.refImage] : [])], aspect);
        } else {
          const r = await fetch("/api/design", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ step: "image", ...body, engine: eng, aspect, image: ref, edit: !!prevImg, tplRef: !!o.tplRef, extra: o.extra || "", logo: hasLogoFile, prevImage: prevImg ? await shrink(prevImg, 1024, 0.9) : "", refImage: o.refImage ? await shrink(o.refImage, 1024, 0.9) : "" }) });
          const j = await r.json().catch(() => ({ error: "The server didn't answer. Try again." }));
          if (!r.ok || !j.image) throw new Error(j.error || "No image came back.");
          img = j.image;
        }
        if (hasLogoFile) img = await stampLogo(img, s.brand.logo!, aspect); // the real logo, exact colours
        const id = uid(); putImage(id, img);
        track("generate_ad", { engine: eng, edit: true, size: aspect });
        say({ id, role: "bot", kind: "design", img, aspect, copy, ask, engine: eng, text: plan.reply || "Done." });
        const made = s.msgs.filter((m) => m.role === "bot" && m.kind === "design").length + 1;
        if (made === 1 || made % 3 === 0) say({ role: "bot", kind: "text", text: "Want to try it in another layout?", chips: [MORE_TPL] });
      } else {
        const L = copy.layout;
        let img = tpl.id === "photo-hero" && !o.fresh ? s.photo : "";
        const needPhoto = L?.look !== "cutout";
        if (needPhoto && (plan.reshoot || !img || o.fresh)) {
          setBusy("design");
          const th2 = say({ role: "bot", kind: "thinking", text: "Shooting the photo… (10-30 seconds)" });
          const r = await fetch("/api/photo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ engine: "cloudflare", aspect: size, image: await shrink(proxied(s.product.image), 500, 0.92), productName: s.product.name, brandName: s.brand.name, scene: `${copy.scene}. Look: ${copy.style}.${plan.keep.length ? ` Keep: ${plan.keep.join(", ")}.` : ""} The product looks real (true materials, natural light, no plastic AI shine). ${L?.textPos === "above" || L?.textPos === "below" ? "The product is centred, large and fully visible; no text space needed." : L?.textPos === "bottom" ? "The bottom 40% is calm background for words." : L?.textPos === "split" ? "The product sits on the right; the left half is calm background for words." : "The product sits in the lower middle; the top 40% is calm background for words."}`, space: L?.textPos === "above" || L?.textPos === "below" ? "none" : L?.textPos === "split" ? "left" : L?.textPos === "bottom" ? "bottom" : "top", colors: [s.brand.primary, s.brand.second] }) });
          const j = await r.json().catch(() => ({ error: "The server didn't answer. Try again." }));
          unsay(th2);
          if (!r.ok || !j.image) throw new Error(j.error || "No photo came back.");
          img = j.image; photos.current = [img, ...photos.current];
        }
        const t = heroT(copy);
        up((x) => ({ tplId: "photo-hero", photo: img, words: { ...x.words, "photo-hero": t }, edited: { ...x.edited, "photo-hero": true } }));
        say({ role: "bot", kind: "ad", tplId: "photo-hero", t, lang, photo: img, size, text: plan.reply || (prev ? "Done." : "Here's your ad. Tell me what to change.") });
      }
    } catch (e) { say({ role: "bot", kind: "text", tone: "bad", text: (e as Error).message }); }
    setBusy("");
  }
  // Undo / "the 2nd one was better": bring an earlier version back as the live ad
  function undoVersion(n: number) {
    const paid = mode === "design" && paidEngine();
    const list = s.msgs.filter((m) => m.role === "bot" && (paid ? m.kind === "design" : m.kind === "ad")) as Extract<Msg, { kind: "ad" | "design" }>[];
    const target = n === -1 ? list[list.length - 2] : list[n - 1];
    if (!target) { say({ role: "bot", kind: "text", text: list.length ? `There are only ${list.length} version${list.length > 1 ? "s" : ""} so far.` : "There's no earlier version yet." }); return; }
    const num = list.indexOf(target) + 1;
    if (target.kind === "design") { say({ role: "bot", kind: "design", img: target.img, aspect: target.aspect, copy: target.copy, ask: target.ask, engine: target.engine, text: `Back to version ${num}.` }); return; }
    up((x) => ({ tplId: target.tplId, lang: target.lang, words: { ...x.words, [target.tplId]: target.t }, ...(target.photo ? { photo: target.photo } : {}), ...(target.size ? { size: target.size } : {}) }));
    say({ role: "bot", kind: "ad", tplId: target.tplId, t: target.t, lang: target.lang, photo: target.photo, size: target.size, text: `Back to version ${num}. Keep going from here.` });
  }
  function useHeadline(hl: string) {
    if (mode === "design" && paidEngine()) { direct(`Headline should be exactly: "${hl}". Change nothing else.`); return; }
    const id = tpl.usesPhoto && tpl.id === "photo-hero" ? "photo-hero" : tpl.id;
    const key = id === "photo-hero" ? "headline" : tpl.fields[0].key;
    const nt = { ...wordsFor(templateById(id)!, s), [key]: hl };
    up((x) => ({ words: { ...x.words, [id]: nt }, edited: { ...x.edited, [id]: true } }));
    say({ role: "bot", kind: "ad", tplId: id, t: nt, lang: s.lang, photo: s.photo || undefined, size: s.size, text: "Headline changed." });
  }
  function useUpload(c: string, quiet = false) {
    const d = upload.current; if (!d) return;
    if (!quiet) say({ role: "user", text: c });
    if (c === COPY_REF) { copyRef(d); return; }
    if (c === AS_PRODUCT) { setProduct({ ...s.product, image: d }, { images: [d, ...s.images] }); say({ role: "bot", kind: "text", text: "Got it, that's your product photo now. Tell me what to make." }); return; }
    photos.current = [d, ...photos.current];
    const hero = tpl.id === "photo-hero";
    const t = hero ? s.words["photo-hero"] : undefined;
    up((x) => ({ photo: d, ...(hero ? {} : { tplId: "photo-hero" }) }));
    say({ role: "bot", kind: "ad", tplId: "photo-hero", t: t || wordsFor(templateById("photo-hero")!, s), lang: s.lang, photo: d, size: s.size, text: "Your photo is the background now." });
  }
  // "Copy this ad's layout": the ad is read once (free), then rebuilt in code with the same places, fonts, colours and
  // feel, new words for their product, a new photo in the same style (one FLUX picture) and their EXACT product.
  // If the layout can't be read, the AI version is made instead, so nothing is ever left undone.
  async function copyRef(ref: string) {
    if (!s.product.image) { say({ role: "bot", kind: "text", text: "I need your product first. Paste its link or upload its photo, then send the ad again." }); return; }
    const fallback = () => { if (mode !== "design") up({ mode: "design" }); direct("Copy the layout and format of the attached reference ad for my product. Keep my product, brand and prices.", { refImage: ref }); };
    setBusy("copy");
    const th = say({ role: "bot", kind: "thinking", text: "Reading the ad's layout, fonts and colours…" });
    try {
      const small = await shrink(ref, 1024, 0.9);
      const rr = await withLimit(50000, fetch("/api/refread", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref: small, product: s.product.name, about: s.about, brand: s.brand.name, price: s.price === "none" ? 0 : s.product.price, was: s.price === "none" ? 0 : s.product.was }) }));
      const j = await rr.json().catch(() => ({}));
      const spec = j.spec as RefSpec | undefined;
      if (!rr.ok || !spec?.lines?.length) { unsay(th); setBusy(""); fallback(); return; }
      setThinking(th, spec.photo ? "Making a photo in the same style with your product (15-40 seconds)…" : "Putting your product into the layout…");
      const prodRef = await productRef([s.product.image, ...s.images], s.product.name || "the product", 640);
      let picture: string | null = null;
      if (spec.photo && spec.scene) {
        const words = spec.lines.map((l) => `${Math.round(l.box[1])}-${Math.round(l.box[1] + l.box[3])}% from the top`).join(", ");
        const body = { step: "image", ask: "A photo for an ad", brief: `${spec.scene} Mood: ${spec.mood}. The product stands about ${Math.round(spec.product[0])}-${Math.round(spec.product[0] + spec.product[2])}% across and ${Math.round(spec.product[1])}-${Math.round(spec.product[1] + spec.product[3])}% down. Keep the areas at ${words} calm and plain for words. No text, letters or logos in the photo.`, product: s.product.name || "the product", brand: s.brand.name, change: "", facts: null, about: s.about, logoSpace: "", engine: "cloudflare", aspect: spec.size, image: prodRef, images: [] };
        const r = await withLimit(120000, fetch("/api/shot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }));
        const pj = await r.json().catch(() => ({}));
        if (r.ok && pj.image) {
          picture = pj.image;
          // their exact product: when the AI's version of it drifted, theirs is set over it
          const same = await sameProduct(prodRef, pj.image, await objectGrid(pj.image).catch(() => null)).catch(() => null);
          if (!same || same.score < 7) picture = await placeExact(pj.image, proxied(s.product.image), spec); // the AI's own version stays when it is truly theirs (it sits most naturally)
        } else if (r.status === 429) { unsay(th); setBusy(""); say({ role: "bot", kind: "text", tone: "bad", text: pj.error || "Today's photos are used up. Try again after 5:30 AM." }); return; }
      }
      if (!picture) picture = await placeExact(null, proxied(s.product.image), { ...spec, photo: false });
      const img = await drawRefAd(spec, picture, rootRef.current);
      const id = uid(); putImage(id, img);
      unsay(th); setBusy("");
      if (mode !== "design") up({ mode: "design" });
      const head = spec.lines[0]?.mine || "", sub = spec.lines.slice(1).map((l) => l.mine).join(" ");
      say({ id, role: "bot", kind: "design", img, aspect: spec.size, copy: { headline: head, sub, cta: "", badge: "", scene: spec.scene, style: spec.mood }, ask: "Copy of the reference layout", engine: "cloudflare", text: "Your ad in that layout, with your product." });
    } catch { unsay(th); setBusy(""); fallback(); }
  }
  function setMode(m: Mode) {
    if (m === mode) return;
    up({ mode: m });
    say({ role: "bot", kind: "text", text: (m === "photo" ? "Product photo is on." : m === "design" ? "AI ad is on." : "Templates are on.") + (s.product.image ? "" : " Upload your product image or paste its link to start.") });
  }
  // The AI reads the request and decides: format, size, language, colours, words and photo
  async function runPlan(ask: string) {
    setBusy("copy");
    const hasAd = s.msgs.some((m) => m.role === "bot" && m.kind === "ad");
    const th = say({ role: "bot", kind: "thinking", text: "Reading what you want…" });
    const input = {
      ask, product: { name: s.product.name, price: withPrice(s.product).price, was: withPrice(s.product).was, about: s.about },
      brand: { name: s.brand.name, primary: s.brand.primary, second: s.brand.second, ink: s.brand.ink, paper: s.brand.paper },
      current: { tplId: tpl.id, size: s.size, lang: s.lang, hasAd },
    };
    let plan: Plan | null = null, err = "";
    try {
      if (info?.copy) {
        const r = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
        const j = await r.json().catch(() => ({}));
        if (r.ok) plan = j.plan; else err = j.error || "";
      } else plan = await puterJson(planPrompt({ ...input, catalog: templates.map((t) => ({ id: t.id, name: t.name, stage: t.stage, why: t.why, usesPhoto: t.usesPhoto })) })) as Plan | null;
    } catch (e) { err = (e as Error).message; }
    unsay(th); setBusy("");
    if (!plan) {
      if (err) { say({ role: "bot", kind: "text", tone: "bad", text: err }); return; }
      writeCopy(ask); return;
    }
    const hex = (c?: string) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c!.toUpperCase() : "");
    const tp = (plan.template && plan.template !== "keep" && templateById(plan.template)) || (hasAd ? tpl : templateById("price-drop")!);
    const size = (SIZES as string[]).includes(plan.size) ? (plan.size as Size) : s.size;
    const lang = (["en", "hl", "hi"] as string[]).includes(plan.lang) ? (plan.lang as Lang) : s.lang;
    const c = plan.colors;
    const brand = c && hex(c.primary) ? { ...s.brand, primary: hex(c.primary), second: hex(c.second) || s.brand.second, ink: hex(c.ink) || s.brand.ink, paper: hex(c.paper) || s.brand.paper } : s.brand;
    up({ tplId: tp.id, size, lang, brand });
    if (plan.reply) say({ role: "bot", kind: "text", text: plan.reply });
    const changed = tp.id !== tpl.id || brand !== s.brand || lang !== s.lang || !hasAd;
    if (plan.brief || changed) await writeCopy(plan.brief || ask, lang, { tpl: tp, brand });
    if (plan.photo) await makePhoto(plan.photo);
  }
  // After the product is in: ask what the ad should do (no format to choose first)
  function askGoal() {
    say({ role: "bot", kind: "text", text: "What should this ad do? Say it in your own words, like **“Christmas sale, quirky headline, square”**. Or tap one:", chips: GOALS });
  }
  function chip(c: string) {
    if (c === MORE_TPL) { moreIdeasNow(); return; }
    if (c === CHANGE_LOGO) { // pick another logo, upload one, or go without: always offered, even when one is saved
      say({ role: "user", text: "Change logo" });
      logoAsked.current = true;
      say({ role: "bot", kind: "logo", site: s.brand.site || "", logos: [...new Set([s.brand.logo, ...kitLogos.current].filter(Boolean) as string[])].slice(0, 4), text: "Pick your logo, upload the right one, or choose No logo:" });
      return;
    }
    if (c === MAKE_IT) { const p = pendingMake.current || { tp: tpl }; pendingMake.current = null; say({ role: "user", text: MAKE_IT.slice(2) }); writeCopy("", p.lang || s.lang, { tpl: p.tp, first: true }); return; }
    if (c === NEW_PHOTO) { fileRef.current?.click(); return; }
    if (c === MORE_FITS) { morePicks(); return; }
    if (c === "Undo smart fit") { say({ role: "user", text: c }); undoFit(); return; }
    if (c === NO_GIFT) { if (!gifts[s.product.image]) { say({ role: "bot", kind: "text", text: "I can't see a second item in your photo to use as the gift. Upload a photo with your product and its gift together, then tap this again." }); return; } up({ gift: !s.gift }); say({ role: "bot", kind: "text", text: s.gift ? "Done, the free gift is off the ad." : "Done, the free gift from your photo is on the ad, with a “+ FREE GIFT” label." }); return; }
    if (c === PRICE_SHOW || c === PRICE_OFF || c === PRICE_NONE) { say({ role: "user", text: c.replace(/^\S+\s/, "") }); setPrice(c === PRICE_NONE ? "none" : c === PRICE_SHOW ? "show" : "off"); return; }
    if (c === AS_LOGO) { useLogo(); return; }
    if (c === UP_LOGO) { logoRef.current?.click(); return; }
    if (c === PICK_SCENE) { setScenesOpen(true); return; }
    if (c === "📸 Product photos (no words)") { say({ role: "user", text: "Product photos" }); setMode("photo"); return; }
    const pre = ALL_PRESETS.find((p) => p.label === c);
    if (pre && att.length) { if (mode !== "photo") up({ mode: "photo" }); send(pre.ask); return; } // photos waiting: send them with this look
    if (pre) { say({ role: "user", text: pre.ask }); if (mode !== "photo") up({ mode: "photo" }); shoot(pre.ask, { fresh: true }); return; }
    if (c === "✨ Surprise me") { say({ role: "user", text: "Surprise me" }); if (mode === "design") direct("Pick the strongest angle for this product and make a scroll-stopping ad.", { fresh: true }); else firstAd(s.product, s.brand, s.about); return; }
    if (c.startsWith(USE_HL)) { const hl = c.slice(USE_HL.length).replace(/^“|”$/g, ""); say({ role: "user", text: c }); useHeadline(hl); return; }
    if (c === COPY_REF || c === AS_PRODUCT || c === AS_BG) { useUpload(c); return; }
    if (c === "🗂️ Show me formats") { if (mode === "design") up({ mode: "template" }); say({ role: "user", text: "Show me formats" }); say({ role: "bot", kind: "picker", stage: "all", text: "Pick a format:" }); return; }
    send(c);
  }
  function setLang(l: Lang, rewrite = false) {
    up((x) => ({ lang: l, words: x.edited[x.tplId] ? x.words : Object.fromEntries(Object.entries(x.words).filter(([id]) => id !== x.tplId)) }));
    if (l === "hi" || (rewrite && s.edited[s.tplId])) writeCopy(l === "hi" ? "Write it in Hindi" : "", l);
    else say({ role: "bot", kind: "text", text: l === "hl" ? "Hinglish it is." : "Back to English." });
  }

  function restore(h: Session) {
    // a search that was still going when this chat was saved can't finish now: drop its spinner
    h = { ...h, msgs: h.msgs.filter((m) => !(m.role === "bot" && (m.kind === "comps" || m.kind === "ideas") && m.loading)) };
    forgetPick(); if (h.pick) chosen.current = h.pick; setS(h); photos.current = []; setSide(false); setPanel(""); setDEdit(null); setView("chat");
    if (!h.product.image) getImage("p:" + h.id).then((img) => { if (img) setS((x) => (x.id !== h.id ? x : { ...x, product: { ...x.product, image: img } })); });
    Promise.all([0, 1].map((i) => getImage(`p:${h.id}:${i}`))).then((ps) => { const got = ps.filter(Boolean) as string[]; if (got.length) setS((x) => (x.id !== h.id ? x : { ...x, pics: got })); });
    const ds = h.msgs.filter((m) => m.role === "bot" && (m.kind === "design" || m.kind === "shot") && !m.img).map((m) => m.id);
    if (ds.length) Promise.all(ds.map((id) => getImage(id).then((img) => [id, img] as const))).then((got) => {
      const map = Object.fromEntries(got.filter(([, v]) => v));
      setS((x) => (x.id !== h.id ? x : { ...x, msgs: x.msgs.map((m) => (m.role === "bot" && (m.kind === "design" || m.kind === "shot") && map[m.id] ? { ...m, img: map[m.id]! } : m)) }));
    });
    // Studio images are too big for history; bring them back from where Studio kept them
    if (h.studio) getStudio(h.studio).then((c) => {
      if (!c) return;
      const full = Object.fromEntries(studioPieces(c).map((p) => [p.id, p]));
      setS((x) => (x.id !== h.id ? x : { ...x, msgs: x.msgs.map((m) => (m.role === "bot" && m.kind === "images" && full[m.id]?.kind === "images" ? { ...m, imgs: (full[m.id] as Extract<ReturnType<typeof studioPieces>[number], { kind: "images" }>).imgs } : m)) }));
    });
  }
  // Open a chat from the old Studio as a /make chat: same product and brand, its AI ads, and you can keep going
  async function openOld(o: Old) {
    const c: OldChat | null = await getStudio(o.id); if (!c) return;
    const st = c.state, kit = st.kit;
    const brand = kit && kit.colors?.length ? applyKit(kit, START_BRAND) : START_BRAND;
    const product: Product = { name: st.product?.name || "", image: st.product?.image || "", price: money(st.product?.price || ""), was: money(st.product?.was || "") };
    const msgs: Msg[] = studioPieces(c).map((p) => (p.kind === "user" ? { id: p.id, role: "user", text: p.text } : p.kind === "text" ? { id: p.id, role: "bot", kind: "text", text: p.text } : { id: p.id, role: "bot", kind: "images", text: p.text, imgs: p.imgs }));
    if (product.image || product.name) msgs.push({ id: uid(), role: "bot", kind: "product", text: "This chat is from the old Studio. Your product is ready here too: tell me what to make, or tap “Another format”." });
    const ns: Session = { ...newSession(), id: "studio-" + o.id, studio: o.id, title: o.title || product.name || "Studio ad", at: o.updated, brand: { ...brand, name: kit?.name || brand.name }, product, images: product.image ? [product.image] : [], msgs };
    restore(ns);
  }
  // A template picked from /templates belongs to the chat it started; a new or older chat starts clean
  function forgetPick() { chosen.current = ""; pendingMake.current = null; if (typeof window !== "undefined" && window.location.search) window.history.replaceState(null, "", window.location.pathname); }
  function startNew(project?: string) { forgetPick(); setS({ ...newSession(), ...(project ? { project } : {}) }); photos.current = []; setInput(""); setSide(false); setPanel(""); setView("chat"); setAtt([]); }
  // sidebar actions: pin, rename, move to a project
  function patchChat(id: string, p: Partial<Session>) {
    setHistory((h) => { const n = h.map((x) => (x.id === id ? { ...x, ...p } : x)); try { if (ukey) localStorage.setItem(ukey, JSON.stringify(n)); } catch { /* ignore */ } return n; });
    if (id === s.id) setS((x) => ({ ...x, ...p }));
  }
  function saveProjects(n: Project[]) { setProjects(n); try { if (ukey) localStorage.setItem(ukey + ":projects", JSON.stringify(n)); } catch { /* ignore */ } }
  function newProject() { const name = (window.prompt("Name your project", "New project") || "").trim(); if (!name) return; const pr = { id: uid(), name, at: Date.now() }; saveProjects([pr, ...projects]); setView("project:" + pr.id); }
  function setThemeTo(t2: "light" | "dark") { setTheme(t2); try { localStorage.setItem("ms-theme", t2); } catch { /* ignore */ } }
  function toggleSide() { setCollapsed((c) => { try { localStorage.setItem("ms-side", c ? "0" : "1"); } catch { /* ignore */ } return !c; }); }
  function flash(t2: string) { setNote(t2); setTimeout(() => setNote(""), 1800); }
  // copy an image so it can be pasted anywhere (clipboards take PNG)
  // The image is handed to the clipboard as a promise inside the click itself, so Chrome keeps the click's
  // permission while the ad is still being drawn (awaiting first and copying after is what Chrome refuses)
  async function copyImg(src: string | Promise<string>) {
    const blobOf = async () => {
      const u = await src;
      const im = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = u.startsWith("data:") ? u : proxied(u); });
      const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext("2d")!.drawImage(im, 0, 0);
      return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("no image"))), "image/png"));
    };
    const done = () => { track("copy_image"); flash("Copied. Paste it anywhere with Ctrl+V"); };
    // a browser that blocks copying pictures (some Edge, Brave and Firefox setups): open it big, where right-click → Copy image works
    const fallback = async () => { const u = await src; openAd(async () => u, "Right-click the picture and choose Copy image"); };
    if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) { fallback(); return; }
    window.focus();
    const blob = blobOf();
    try { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); done(); return; } catch { /* some browsers take only a finished picture */ }
    try { await navigator.clipboard.write([new ClipboardItem({ "image/png": await blob })]); done(); } catch { fallback(); }
  }
  // Tap the ad to see it full size, with Copy and Download, like in ChatGPT
  async function openAd(png: () => Promise<string>, caption: string) {
    setBusy("view");
    try { const src = await png(); setViewer({ list: [{ id: "ad-" + Date.now(), src, caption, kind: "design" }], i: 0 }); }
    catch { flash("Couldn't open it here. Use Download instead."); }
    setBusy("");
  }
  function remove(id: string) {
    setHistory((h) => { const n = h.filter((x) => x.id !== id); try { if (ukey) localStorage.setItem(ukey, JSON.stringify(n)); } catch { /* ignore */ } return n; });
    if (id.startsWith("studio-")) { const sid = id.slice(7); deleteStudio(sid); setOld((o) => o.filter((x) => x.id !== sid)); }
    const gone = history.find((x) => x.id === id);
    gone?.msgs.forEach((m) => { if (m.role === "bot" && (m.kind === "design" || m.kind === "shot")) dropImage(m.id); });
    if (id === s.id) startNew();
  }
  function openVersion(m: Extract<Msg, { kind: "ad" }>) {
    const x = templateById(m.tplId);
    up((y) => ({ tplId: m.tplId, lang: m.lang, words: { ...y.words, [m.tplId]: m.t }, ...(m.photo ? { photo: m.photo } : {}) }));
    if (!x) return;
    // Like ChatGPT: no extra messages, the live ad at the bottom just becomes this version
    if (m.size) up({ size: m.size });
    setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 50);
  }

  // ── rendering helpers ──
  const md = (txt: string) => txt.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith("**") ? <b key={i}>{p.slice(2, -2)}</b> : <span key={i}>{p}</span>));
  const lastProductId = [...s.msgs].reverse().find((m) => m.role === "bot" && m.kind === "product")?.id;
  const lastAdId = [...s.msgs].reverse().find((m) => m.role === "bot" && m.kind === "ad")?.id;
  useEffect(() => { // a new ad in a coded layout: fit it to their product once, by itself, when the free model is there
    if (!lastAdId || !info?.copy || !tpl.spec || s.adj?.[tpl.id] || busy) return;
    const tm = setTimeout(() => { smartFit(false); }, 900);
    return () => clearTimeout(tm);
  }, [lastAdId, tpl.id, info?.copy, busy]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── premium look: FLUX (Cloudflare) remixes the layout's own picture with their real product, about ₹0.17 ──
  const tplSpec = tpl.spec as unknown as Spec | undefined;
  const remixable = !!(info?.remix && tplSpec && canRemix(tplSpec) && s.product.image && !(remixKind(tplSpec) === "mood" && designedLayout(tplSpec)));
  async function offscreen(htmlStr: string, w: number, h: number): Promise<HTMLDivElement> {
    const host = document.createElement("div");
    host.style.cssText = `position:fixed;left:-30000px;top:0;width:${w}px;height:${h}px;pointer-events:none`;
    host.innerHTML = htmlStr;
    rootRef.current!.appendChild(host);
    await Promise.all([...host.querySelectorAll("img")].map((i) => (i.complete ? Promise.resolve() : i.decode().catch(() => null))));
    await document.fonts.ready;
    return host;
  }
  async function startRemix(x: Template, z: Size, again = false) {
    const sp = x.spec as unknown as Spec | undefined;
    if (!sp || !canRemix(sp) || !s.product.image) return;
    const k = rxKey(x.id, z), [w, h] = DIMS[z];
    if (rxStarted.current.has(k) && !again) return; // already making this one
    rxStarted.current.add(k);
    const kind = remixKind(sp), bgOnly = kind === "mood";
    // A designed layout (a message bubble, a receipt, lines, cards) is never restyled as a whole: a new background
    // would wipe its boxes and lines. It keeps the template exactly as drawn, with their real product
    const designedL = designedLayout(sp);
    if (bgOnly && designedL) return;
    if (!again) { const saved = await getImage("rx2:" + k).catch(() => null); if (saved) { const grid = bgOnly || designedL ? null : await objectGrid(saved).catch(() => null); setRemixes((r) => ({ ...r, [k]: { img: saved, grid, bg: bgOnly } })); return; } }
    const note = (t2: string) => setRemixes((r) => ({ ...r, [k]: { ...r[k], busy: true, note: t2, err: undefined, quota: false } }));
    note(bgOnly ? "Restyling this layout to suit your product…" : "Making the premium version with your real product…");
    try {
      // what FLUX starts from: the layout's own photo (photo-led), or its empty background drawn here
      let baseImg: string;
      if (kind === "photo") baseImg = await shrink(`/statics/full/${sp.id}.webp`, 768, 0.9);
      else {
        const host = await offscreen(renderAdRaw(x, { ...base, t: {}, lang: s.lang, bare: true }, z), w, h);
        try { baseImg = await shrink(await toPng(host.firstElementChild as HTMLElement, { width: w, height: h, pixelRatio: 1, cacheBust: false }), 768, 0.9); } finally { host.remove(); }
      }
      const ref = await productRef([s.product.image, ...s.images], s.product.name || "the product", 512); // only the main product
      const words = x.id === tpl.id ? t : wordsFor(x);
      // A designed layout (a message bubble, a receipt, lines, cards): the picture may change ONLY inside the product's
      // spot, so the bubble, divider, badge and boxes stay exactly as the template draws them
      const Ls = sp.L as Layer[];
      const designed = designedL;
      let keepBoxes: { boxes: [number, number, number, number][]; pad: number } | undefined =
        (kind === "spot" || kind === "inpic") && z === (sp as { size?: string }).size && Ls.some((l) => l.t === "pho") && !Ls.some((l) => l.t === "pro") ? { boxes: Ls.filter((l) => l.t === "pho").map((l) => [l.b[0], l.b[1], l.b[2], l.b[3] ?? l.b[2]] as [number, number, number, number]), pad: 0 } : undefined;
      if (!keepBoxes && kind === "spot" && designed) {
        let boxes: [number, number, number, number][] = [];
        if (z === (sp as { size?: string }).size) boxes = Ls.filter((l) => (l.t === "pro" || l.t === "pho") && l.b[2] * (l.b[3] || l.b[2]) > 300).map((l) => [l.b[0], l.b[1], l.b[2], l.b[3] ?? l.b[2]] as [number, number, number, number]);
        else { // another size moves the spot: find where the product is drawn in that size
          const host = await offscreen(renderAdRaw(x, { ...base, t: words, lang: s.lang }, z), w, h);
          try {
            const root = (host.firstElementChild as HTMLElement).getBoundingClientRect();
            const best = [...host.querySelectorAll("img")].map((i) => { const r = (i.parentElement || i).getBoundingClientRect(); return { r, a: r.width * r.height }; }).filter((o) => o.a > 0 && o.a < root.width * root.height * 0.7).sort((p, q) => q.a - p.a)[0];
            if (best) boxes = [[((best.r.left - root.left) / root.width) * 100, ((best.r.top - root.top) / root.height) * 100, (best.r.width / root.width) * 100, (best.r.height / root.height) * 100]];
          } finally { host.remove(); }
        }
        if (boxes.length) keepBoxes = { boxes, pad: 4 };
      }
      const out = await withLimit(150000, remixAd({
        tpl: sp.id, size: z, product: s.product.name || "the product", base: baseImg, ref, onNote: note,
        orig: kind === "inpic" ? await shrink(`/statics/full/${sp.id}.webp`, 768, 0.9) : undefined, check: !bgOnly,
        // a designed layout (chat screen, card, table): everything outside the product's spot stays exactly as drawn
        // (only a framed photo spot: a free-standing product can be drawn bigger than its box, and must never be cut)
        keep: keepBoxes,
        measure: async (img, grid) => {
          const host = await offscreen(renderAdRaw(x, { ...base, t: words, lang: s.lang, remix: img }, z), w, h);
          try { await fitText(host); return clearOfProduct(host, grid, w, h); } finally { host.remove(); }
        },
      }));
      putImage("rx2:" + k, out.img).catch(() => null);
      setRemixes((r) => ({ ...r, [k]: { img: out.img, bg: bgOnly, grid: keepBoxes ? null : out.grid, inr: out.inr, tries: out.tries, score: out.score } })); // kept in its spot: nothing to move the words away from
      track("remix", { tpl: sp.id, size: z, tries: out.tries, score: out.score ?? -1 });
    } catch (e) {
      const quota = e instanceof RemixQuota;
      setRemixes((r) => ({ ...r, [k]: { err: (e as Error).message, quota } }));
    }
  }
  useEffect(() => { // "add my logo, also add Shop Now": the second part, on the ad that now has the logo
    if (!pendingEdit.current || busy) return;
    const t0 = pendingEdit.current; pendingEdit.current = "";
    editAd(t0);
  }, [s.msgs.length, busy]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { // earlier ads in this chat get it too (the last 4), one at a time, so none stays a cut-out
    if (!premium || !info?.remix || !s.product.image || mode !== "template") return;
    const ads = s.msgs.filter((m): m is Extract<Msg, { kind: "ad" }> => m.role === "bot" && m.kind === "ad").slice(-4);
    const busyNow = Object.values(remixes).some((r) => r.busy);
    if (busyNow) return;
    for (const m of ads) {
      const x = templateById(m.tplId), z = m.size || s.size;
      if (x?.spec && !remixes[rxKey(x.id, z)]) { startRemix(x, z); return; }
    }
  }, [premium, info?.remix, s.msgs.length, remixes, s.product.image, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { // the latest ad in a layout that suits it gets the premium look, once per layout, size and photo
    if (!premium || !remixable || !lastAdId || mode !== "template") return;
    if (remixes[rxKey(tpl.id, s.size)]) return;
    startRemix(tpl, s.size);
  }, [premium, remixable, lastAdId, tpl.id, s.size, s.product.image, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  function productCard() {
    const p = s.product;
    return (
      <div className="cm-card cm-prod">
        <div className="cm-prod-top">
          <div className="cm-prod-img">{p.image ? <img src={proxied(p.image)} alt="" /> : <span>No photo</span>}</div>
          <div className="cm-prod-f">
            <input className="cm-in big" value={p.name} placeholder="Product name" onChange={(e) => up({ product: { ...p, name: e.target.value }, title: e.target.value || "New ad" })} aria-label="Product name" />
            <div className="cm-row">
              <label>Price<input className="cm-in" inputMode="numeric" value={p.price ?? ""} placeholder="₹" onChange={(e) => up({ product: { ...p, price: money(e.target.value) } })} /></label>
              <label>MRP<input className="cm-in" inputMode="numeric" value={p.was ?? ""} placeholder="₹" onChange={(e) => up({ product: { ...p, was: money(e.target.value) } })} /></label>
            </div>
          </div>
        </div>
        {s.images.length > 1 && <div className="cm-thumbs">{s.images.map((src) => <button key={src.slice(-60)} className={p.image === src ? "on" : ""} onClick={() => up({ product: { ...p, image: src } })} aria-label="Use this photo"><img src={proxied(src)} alt="" /></button>)}</div>}
        <div className="cm-brandline">
          {s.brand.logo && <label className="cm-logo-t" title="Show logo on the ad"><input type="checkbox" checked={s.showLogo} onChange={(e) => up({ showLogo: e.target.checked })} /><img src={proxied(s.brand.logo)} alt="Logo" className="cm-logo" /></label>}
          <input className="cm-in bare" value={s.brand.name} onChange={(e) => up({ brand: { ...s.brand, name: e.target.value } })} aria-label="Brand name" placeholder="Brand" />
          <input className="cm-in bare site" value={s.brand.site || ""} onChange={(e) => up({ brand: { ...s.brand, site: e.target.value } })} aria-label="Website" placeholder="yourbrand.in" />
          {(["primary", "second", "ink", "paper"] as const).map((k) => <label key={k} className="cm-sw" title={{ primary: "Main colour", second: "Second colour", ink: "Text colour", paper: "Background" }[k]} style={{ background: s.brand[k] }}><input type="color" value={s.brand[k]} onChange={(e) => up({ brand: { ...s.brand, [k]: e.target.value.toUpperCase() } })} /></label>)}
        </div>
      </div>
    );
  }
  const setWord = (k: string, v: string) => up((x) => ({ words: { ...x.words, [tpl.id]: { ...wordsFor(tpl, x), [k]: v } }, edited: { ...x.edited, [tpl.id]: true } }));
  // One result: the picture, then its actions, then sizes. Same for photos and AI ads.
  function outImage(src: string, alt: string, aspect: Size, latest: boolean) {
    const [w, h] = aspect === "1:1" ? [1, 1] : aspect === "4:5" ? [4, 5] : [9, 16];
    const width = Math.round(Math.min(tw - 40, latest ? 520 : 400, (vh * (latest ? 0.5 : 0.4)) * (w / h)));
    return <button type="button" className="cm-oimg-b" onClick={() => openViewer(src)} aria-label="Open image"><img className="cm-oimg" src={src} alt={alt} style={{ width }} onLoad={latest ? () => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }) : undefined} /></button>;
  }
  function chatPics(): Pic[] {
    return s.msgs.filter((m): m is Extract<Msg, { kind: "design" | "shot" }> => m.role === "bot" && (m.kind === "design" || m.kind === "shot") && !!m.img).map((m) => ({ id: m.id, src: m.img, caption: m.kind === "design" ? m.copy.headline || m.ask : m.ask, kind: m.kind }));
  }
  function openViewer(src: string) { const list = chatPics(); const i = Math.max(0, list.findIndex((x) => x.src === src)); setViewer({ list: list.length ? list : [{ id: "x", src, caption: "", kind: "design" }], i }); }
  function sizes(cur: Size, onPick: (z: Size) => void) {
    return <div className="cm-sizes" role="group" aria-label="Size">{SIZES.map((z) => <button key={z} className={cur === z ? "on" : ""} disabled={!!busy} onClick={() => { if (z !== cur) onPick(z); }}>{z}</button>)}</div>;
  }
  function shotCard(m: Extract<Msg, { kind: "shot" }>, latest: boolean) {
    const name = `${s.brand.name}-photo-${m.aspect.replace(":", "x")}.png`;
    if (!m.img) return <p className="cm-fine left">This photo isn't saved in this browser anymore.</p>;
    return (
      <div className="cm-out">
        {outImage(m.img, m.ask, m.aspect, latest)}
        <div className="cm-obar">
          <button onClick={() => saveImg(m.img, name)} title="Download"><Ico n="down" />Download</button>
          <button onClick={() => copyImg(m.img)} title="Copy image"><Ico n="copy" />Copy</button>
          {latest && <button onClick={() => photoToAd(m.img)} disabled={!!busy}><Ico n="wand" />Make an ad with it</button>}
          {latest && <button onClick={() => { say({ role: "user", text: "Another take" }); shoot(m.ask, { fresh: true, aspect: m.aspect, brief: m.brief }); }} disabled={!!busy} title="Another take"><Ico n="redo" />Another take</button>}
        </div>
        {latest && sizes(m.aspect, (z) => { say({ role: "user", text: `Make it ${z}` }); resizeShot(m, z); })}
      </div>
    );
  }
  function designCard(m: Extract<Msg, { kind: "design" }>, latest: boolean) {
    const name = `${s.brand.name}-ai-${m.aspect.replace(":", "x")}.png`;
    if (!m.img) return <p className="cm-fine left">This AI ad isn't saved in this browser anymore.</p>;
    return (
      <div className="cm-out">
        {outImage(m.img, m.copy.headline, m.aspect, latest)}
        <div className="cm-obar">
          <button onClick={() => saveImg(m.img, name)} title="Download"><Ico n="down" />Download</button>
          <button onClick={() => copyImg(m.img)} title="Copy image"><Ico n="copy" />Copy</button>
          {latest && <button className={fix ? "on" : ""} onClick={() => { setDEdit(null); setFix(fix ? null : { swaps: [] }); }}><Ico n="type" />Edit words</button>}
          {latest && <button onClick={() => { say({ role: "user", text: "Make a new version" }); runDesign(m.ask, { fresh: true, aspect: m.aspect }); }} disabled={!!busy}><Ico n="redo" />New version</button>}
        </div>
        {latest && sizes(sizeAsk?.id === m.id ? sizeAsk.z : m.aspect, (z) => setSizeAsk(sizeAsk?.id === m.id && sizeAsk.z === z ? null : { id: m.id, z }))}
        {latest && sizeAsk?.id === m.id && <div className="cm-sizeask">
          <span>Make it {sizeAsk.z}:</span>
          <button onClick={() => { const z = sizeAsk.z; setSizeAsk(null); say({ role: "user", text: `Make it ${z}, extend the background` }); resizeDesign(m, z); }} disabled={!!busy}><b>Extend background</b><small>Same ad, scene filled in</small></button>
          <button onClick={() => { const z = sizeAsk.z; setSizeAsk(null); say({ role: "user", text: `Redesign the layout for ${z}` }); relayout(m, z); }} disabled={!!busy}><b>Redesign layout</b><small>Uses 1 image · elements re-arranged for {sizeAsk.z}</small></button>
        </div>}
        {fix && (fix.id ? fix.id === m.id : latest) && <TextFix key={"fix" + m.id} img={m.img} swaps={fix.swaps} onCancel={() => setFix(null)} onApply={(out, words) => {
          const id = uid(); putImage(id, out); setFix(null);
          say({ id, role: "bot", kind: "design", img: out, aspect: m.aspect, copy: m.copy, ask: m.ask, engine: m.engine, text: `Changed the words to “${words}”. The picture stayed the same.` });
        }} />}
      </div>
    );
  }
  // While FLUX works, the ad itself says so (never the old cut-out passed off as the result); a failure is shown on the ad too
  function rxWait(id: string, z: Size) {
    const x = templateById(id);
    if (!premium || !info?.remix || !x?.spec || !s.product.image) return null;
    const rx = remixes[rxKey(id, z)];
    if (rx?.img) return null;
    if (rx?.err) return <span className="cm-rx-over bad">{rx.quota ? rx.err : `The premium picture failed: ${rx.err}`}<br /><span role="button" tabIndex={0} className="cm-rx-btn" onClick={(e) => { e.stopPropagation(); startRemix(x, z, true); }}>Try again</span></span>;
    if (!rx?.busy && !(id === tpl.id && z === s.size && remixable)) return null; // nothing is being made for this one: show it as it is
    return <span className="cm-rx-over"><span className="cm-spin" /> {rx?.note || "Making your premium ad with your real product…"}</span>;
  }
  function adCard(m: Extract<Msg, { kind: "ad" }>, latest: boolean) {
    const x = templateById(m.tplId) || tpl;
    if (!latest) {
      const sz = m.size || "4:5";
      const [ow, oh] = DIMS[sz];
      const d2 = { ...base, photo: m.photo ? proxied(m.photo) : base.photo, t: m.t, lang: m.lang };
      const r2 = renderAd(x, d2, sz);
      const h2 = addExtras(r2, d2, sz, fitEx(r2, sz, m.ex));
      const width = Math.round(Math.min(tw - 40, 400, (vh * 0.42) * (ow / oh)));
      return (
        <div className="cm-out">
          <button type="button" className="cm-oframe cm-open" onContextMenu={(e) => { e.preventDefault(); copyImg(exportSize(sz, x, m.t, m.lang, m.photo || "", m.ex)); }} onClick={() => openAd(() => exportSize(sz, x, m.t, m.lang, m.photo || "", m.ex), x.name)} aria-label="Open full size" title="Open full size"><AdFrame html={h2} w={ow} h={oh} width={width} fit grid={rxOf(x.id, sz)?.img ? rxOf(x.id, sz)?.grid : null} />{rxWait(x.id, sz)}</button>
          <div className="cm-obar">
            <button onClick={() => openVersion(m)}><Ico n="type" />Edit this one</button>
            <button onClick={() => download(false, m)} disabled={busy === "export"}><Ico n="down" />Download</button>
          </div>
        </div>
      );
    }
    return (
      <div className="cm-out">
        <button type="button" className="cm-oframe cm-open" key={tpl.id + s.size} onContextMenu={(e) => { e.preventDefault(); copyImg(exportSize(s.size)); }} onClick={() => openAd(() => exportSize(s.size), tpl.name)} aria-label="Open full size" title="Open full size"><AdFrame html={html} w={W} h={H} width={liveW} fit grid={rxOf(tpl.id, s.size)?.img ? rxOf(tpl.id, s.size)?.grid : null} />{busy === "view" && <span className="cm-open-wait">Opening…</span>}{rxWait(tpl.id, s.size)}</button>
        <div className="cm-obar">
          <button onClick={() => download(false)} disabled={busy === "export"}><Ico n="down" />{busy === "export" ? "Saving…" : "Download"}</button>
          <button onClick={() => copyImg(exportSize(s.size))}><Ico n="copy" />Copy</button>
          <button className={panel === "words" ? "on" : ""} onClick={() => setPanel(panel === "words" ? "" : "words")} aria-expanded={panel === "words"}><Ico n="type" />Edit words</button>
          <button onClick={() => { say({ role: "user", text: "Rewrite it for my product" }); writeCopy(); }} disabled={busy === "copy"}><Ico n="wand" />Rewrite</button>
          <button onClick={() => { if (tpl.id.startsWith("lib-")) { say({ role: "user", text: "Show me another layout" }); morePicks(false); return; } say({ role: "user", text: "Show me another format" }); say({ role: "bot", kind: "picker", stage: tpl.stage, text: `Other ${tpl.stage.toUpperCase()} formats:` }); }}><Ico n="grid" />Another format</button>
          
          <button onClick={() => download(true)} disabled={busy === "export"}><Ico n="down" />All 3 sizes</button>
          {false && remixable && <button className={premium ? "on" : ""} onClick={() => { const v = !premium; setPremium(v); try { localStorage.setItem("ms-premium", v ? "1" : "0"); } catch { /* ignore */ } }} aria-pressed={premium}><Ico n="wand" />{premium ? "Premium look" : "Free look"}</button>}
        </div>
        {remixable && premium && (() => {
          const rx = remixes[rxKey(tpl.id, s.size)];
          if (!rx) return null;
          if (rx.busy) return <p className="cm-fine left cm-rx">✨ {rx.note || "Making the premium version…"} The simple version shows until it's ready.</p>;
          if (rx.quota) return <p className="cm-fine left cm-rx">{rx.err} </p>;
          if (rx.err) return <p className="cm-fine left cm-rx">Couldn't make the premium version: {rx.err} <button className="cm-link" onClick={() => startRemix(tpl, s.size, true)}>Try again</button></p>;
          return <p className="cm-fine left cm-rx">✨ Premium look: {rx.bg ? "this layout restyled to suit your product" : "your real product redrawn into this layout"}. <button className="cm-link" onClick={() => startRemix(tpl, s.size, true)}>Make another</button></p>;
        })()}
        <div className="cm-orow">
          {sizes(s.size, (z) => up({ size: z }))}
          <div className="cm-sizes">{([["en", "EN"], ["hl", "Hinglish"], ["hi", "हिंदी"]] as const).map(([k, l]) => <button key={k} className={s.lang === k ? "on" : ""} onClick={() => setLang(k)}>{l}</button>)}</div>
          <span className="cm-oname">{tpl.name}</span>
        </div>
        {panel === "words" && (
          <div className="cm-pane">
            <p className="cm-why">{tpl.why}</p>
            {tpl.tip && <p className="cm-tip">{tpl.tip}</p>}
            {tpl.fields.map((f) => (
              <label key={f.key} className="cm-field">{f.label}{f.hint && <small>{f.hint}</small>}
                {f.kind === "long" || f.kind === "list"
                  ? <textarea className="cm-in" rows={f.kind === "list" ? Math.min(7, Math.max(3, (t[f.key] || "").split("\n").length + 1)) : 3} value={t[f.key] ?? ""} onChange={(e) => setWord(f.key, e.target.value)} />
                  : <input className="cm-in" value={t[f.key] ?? ""} onChange={(e) => setWord(f.key, e.target.value)} />}
              </label>))}
            <div className="cm-pane-foot"><button className="ghost" onClick={() => up((x) => ({ words: Object.fromEntries(Object.entries(x.words).filter(([id]) => id !== tpl.id)), edited: { ...x.edited, [tpl.id]: false } }))}>Reset words</button><button onClick={() => setPanel("")}>Done</button></div>
          </div>
        )}
        {panel === "photo" && (
          <div className="cm-pane">
            <p className="cm-why">Puts your real product into a new scene. One photo per click.</p>
            {photos.current.length > 0 && <div className="cm-thumbs">
              <button className={!s.photo ? "on" : ""} onClick={() => up({ photo: "" })}>None</button>
              {photos.current.map((src) => <button key={src.slice(-40)} className={s.photo === src ? "on" : ""} onClick={() => up({ photo: src })} aria-label="Use this photo"><img src={src} alt="" /></button>)}
            </div>}
            <div className="cm-chips">{SCENES.map((x2) => <button key={x2} className={scene === x2 ? "on" : ""} onClick={() => setScene(x2)}>{x2}</button>)}</div>
            <textarea className="cm-in" rows={2} value={scene} onChange={(e) => setScene(e.target.value)} aria-label="Describe the scene" />
            <div className="cm-pane-foot">
              <button onClick={() => { say({ role: "user", text: `Photoshoot: ${scene}` }); setPanel(""); makePhoto(); }} disabled={busy === "photo" || !engine}>{busy === "photo" ? "Shooting…" : "Make 1 photo"}</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  addFilesRef.current = addFiles;
  const anyAd = s.msgs.some((m) => m.role === "bot" && (m.kind === "ad" || m.kind === "design"));
  const suggestions = !hasProduct && mode === "photo" ? (att.length ? [PICK_SCENE, ...presetsFor(`${s.product.name} ${s.about}`).map((p) => p.label)] : ["📎 Upload a photo", PICK_SCENE])
    : !hasProduct
    ? ["Try an example: glowe.in/products/barrier-serum", "📎 Upload a photo", "🗂️ Browse formats"]
    : mode === "photo" ? (lastShot ? [PICK_SCENE, "Warmer light", "Add a marble surface", "Make the product bigger", "Pure white background", "Story size", "Download", ...presetsFor(`${s.product.name} ${s.about}`).map((p) => p.label)] : [PICK_SCENE, ...presetsFor(`${s.product.name} ${s.about}`).map((p) => p.label)])
    : !anyAd ? []
    : mode === "design" ? ["Make the product bigger", "Center everything", "Show % OFF instead of price", "Make the headline funnier", "More contrast", "Story size", "Download"]
    : readProduct(s.product.name, s.about) === "devotional" ? ["Make it for Diwali", "Gift angle: for a new home", MORE_FITS, "Story size", "In Hinglish", "Download"]
    : ["Make it festive", "Rewrite with a sharper hook", MORE_FITS, "Story size", "In Hinglish", "Photoshoot on a marble counter", "Download"];

  // sidebar rows: pinned first, then recents; projects and Studio chats included
  type Row = { id: string; title: string; at: number; pinned: boolean; project?: string; open: () => void; studio: boolean };
  const rows: Row[] = useMemo(() => {
    const mine = new Set(history.map((h) => h.id));
    return [
      ...history.map((h) => ({ id: h.id, title: h.title, at: h.at, pinned: !!h.pinned, project: h.project, open: () => restore(h), studio: !!h.studio })),
      ...old.filter((o) => !mine.has("studio-" + o.id)).map((o) => ({ id: "studio-" + o.id, title: o.title || "Studio ad", at: o.updated, pinned: false, open: () => { openOld(o); }, studio: true })),
    ].sort((a, b) => b.at - a.at);
  }, [history, old]); // eslint-disable-line react-hooks/exhaustive-deps
  const pinned = rows.filter((r) => r.pinned), recents = rows.filter((r) => !r.pinned);
  const engList = mode === "photo" || mode === "template" ? info?.photo || [] : mode === "design" ? info?.design || [] : [];
  const curEng = mode === "photo" || mode === "template" ? pEngine : mode === "design" ? dEngine : "";
  const engName = (en: string) => (info?.labels[en] || en).split(" · ")[0];
  const engDesc = (en: string) => (info?.labels[en] || "").split(" · ").slice(1).join(" · ");
  const pickEng = (en: string) => { if (mode === "photo" || mode === "template") { setPEngine(en); try { localStorage.setItem("ms-photo-engine2", en); } catch { /* ignore */ } } else { setDEngine(en); try { localStorage.setItem("ms-design-engine", en); } catch { /* ignore */ } } setPop(""); };
  const MODES: [Mode, string, string, string][] = [["photo", "Product photo", "Listing photos of your real product, no words", "camera"], ["design", "AI ad", "AI designs the whole ad from your product", "spark"], ["template", "Templates", "Proven formats, every word editable, always spelled right", "grid"]];
  const curMode = MODES.find((x) => x[0] === mode)!;
  const projectOf = (id?: string) => projects.find((p2) => p2.id === id);
  const curProject = view.startsWith("project:") ? projectOf(view.slice(8)) : undefined;
  const found = search == null ? [] : rows.filter((r) => { const q2 = search.trim().toLowerCase(); if (!q2) return true; const h = history.find((x) => x.id === r.id); return r.title.toLowerCase().includes(q2) || !!h?.msgs.some((m) => "text" in m && typeof m.text === "string" && m.text.toLowerCase().includes(q2)); }).slice(0, 30);

  const rowItem = (r: Row) => (
    <div key={r.id} className={"cm-row-i" + (r.id === s.id && view === "chat" ? " on" : "") + (pop === "row:" + r.id ? " menu" : "")}>
      {renaming?.id === r.id
        ? <input className="cm-ren" autoFocus value={renaming.title} onChange={(e) => setRenaming({ id: r.id, title: e.target.value })} onBlur={() => { if (renaming.title.trim()) patchChat(r.id, { title: renaming.title.trim() }); setRenaming(null); }} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") setRenaming(null); }} />
        : <button className="cm-row-t" onClick={r.open} title={r.title}>{r.title}</button>}
      {!r.studio && <div className="cm-row-m" data-pop>
        <button className="cm-row-dots" aria-label={`Options for ${r.title}`} onClick={() => setPop(pop === "row:" + r.id ? "" : "row:" + r.id)}><Ico n="dots" /></button>
        {pop === "row:" + r.id && <div className="cm-menu">
          <button onClick={() => { patchChat(r.id, { pinned: !r.pinned }); setPop(""); }}><Ico n="pin" />{r.pinned ? "Unpin" : "Pin"}</button>
          <button onClick={() => { setRenaming({ id: r.id, title: r.title }); setPop(""); }}><Ico n="type" />Rename</button>
          {projects.length > 0 && <><p className="cm-menu-h">Move to project</p>{projects.map((p2) => <button key={p2.id} onClick={() => { patchChat(r.id, { project: r.project === p2.id ? undefined : p2.id }); setPop(""); }}><Ico n="folder" />{p2.name}{r.project === p2.id ? " ✓" : ""}</button>)}</>}
          <button className="bad" onClick={() => { remove(r.id); setPop(""); }}><Ico n="trash" />Delete</button>
        </div>}
      </div>}
    </div>
  );

  return (
    <div className={"cm" + (side ? " side-open" : "") + (collapsed ? " folded" : "")} data-theme={theme} ref={rootRef}>
      {/* ── sidebar ── */}
      <aside className="cm-side" aria-label="Chats">
        <div className="cm-side-top">
          {!collapsed && <Link className="cm-logo-link" href="/"><img src="/burrow-mark.svg" alt="" width={26} height={26} />burrow</Link>}
          <button className="cm-ib" onClick={() => (side ? setSide(false) : toggleSide())} aria-label={collapsed ? "Open sidebar" : "Close sidebar"} title={collapsed ? "Open sidebar" : "Close sidebar"}><Ico n="side" /></button>
        </div>
        <nav className="cm-snav">
          <button onClick={() => startNew()} title="New chat"><Ico n="new" /><span>New chat</span></button>
          <button onClick={() => setSearch("")} title="Search (Ctrl+K)"><Ico n="search" /><span>Search</span></button>
          <button className={view === "projects" || view.startsWith("project:") ? "on" : ""} onClick={() => { setView("projects"); setSide(false); }} title="Projects"><Ico n="folder" /><span>Projects</span></button>
          <button className={view === "library" ? "on" : ""} onClick={() => { setView("library"); setSide(false); }} title="Library"><Ico n="img" /><span>Library</span></button>
          <Link href="/templates" title="Templates"><Ico n="grid" /><span>Templates</span></Link>
          <Link href="/tools" title="Free tools"><Ico n="tool" /><span>Free tools</span></Link>
        </nav>
        <div className="cm-list">
          {pinned.length > 0 && <><p className="cm-lh">Pinned</p>{pinned.map(rowItem)}</>}
          <p className="cm-lh">Recents</p>
          {!recents.length && <p className="cm-empty">Your chats show up here.</p>}
          {recents.map(rowItem)}
        </div>
        <div className="cm-acct" data-pop>
          <button className="cm-acct-b" onClick={() => setPop(pop === "acct" ? "" : "acct")} title="Account">
            {me?.picture ? <img src={me.picture} alt="" referrerPolicy="no-referrer" /> : <i>{(me?.name || me?.email || "?")[0]?.toUpperCase()}</i>}
            <span><b>{me?.name || "You"}</b><small>{me?.email || me?.phone || "Free plan"}</small></span>
          </button>
          {pop === "acct" && <div className="cm-menu up">
            <p className="cm-menu-h">{me?.email || me?.phone}</p>
            <div className="cm-theme" role="group" aria-label="Theme"><button className={theme === "light" ? "on" : ""} onClick={() => setThemeTo("light")}><Ico n="sun" />Light</button><button className={theme === "dark" ? "on" : ""} onClick={() => setThemeTo("dark")}><Ico n="moon" />Dark</button></div>
            <Link href="/#pricing"><Ico n="spark" />Plans</Link>
            <Link href="/privacy"><Ico n="doc" />Privacy</Link>
            <a href="/api/auth/signout"><Ico n="out" />Sign out</a>
          </div>}
        </div>
      </aside>
      <div className="cm-scrim" onClick={() => setSide(false)} />

      {/* ── main ── */}
      <section className="cm-main">
        <header className="cm-top">
          <button className="cm-ib only-phone" onClick={() => setSide(true)} aria-label="Open sidebar"><Ico n="side" /></button>
          <p className="cm-title">{view === "library" ? "Library" : view === "projects" ? "Projects" : curProject ? curProject.name : s.msgs.length ? s.title : ""}{view === "chat" && projectOf(s.project) ? <small> · {projectOf(s.project)!.name}</small> : null}</p>
          <button className="cm-ib only-phone" onClick={() => startNew()} aria-label="New chat"><Ico n="new" /></button>
        </header>

        {view === "library" ? <Library sessions={[s, ...history.filter((h) => h.id !== s.id)]} onView={(list, i) => setViewer({ list, i })} onCopy={copyImg} onSave={saveImg} />
        : view === "projects" ? (
          <div className="cm-page">
            <div className="cm-page-h"><h2>Projects</h2><button className="cm-btn" onClick={newProject}><Ico n="new" />New project</button></div>
            {!projects.length && <p className="cm-empty big">Group chats by product, brand or campaign. Create a project, then move chats into it from the ⋯ menu.</p>}
            <div className="cm-pgrid">{projects.map((p2) => { const n = history.filter((h) => h.project === p2.id).length; return <button key={p2.id} className="cm-pcard" onClick={() => setView("project:" + p2.id)}><Ico n="folder" /><b>{p2.name}</b><small>{n} {n === 1 ? "chat" : "chats"} · {ago(p2.at)}</small></button>; })}</div>
          </div>)
        : curProject ? (
          <div className="cm-page">
            <div className="cm-page-h"><button className="cm-ib" onClick={() => setView("projects")} aria-label="All projects">←</button><h2>{curProject.name}</h2>
              <button className="cm-btn ghost" onClick={() => { const n = (window.prompt("Rename project", curProject.name) || "").trim(); if (n) saveProjects(projects.map((x) => (x.id === curProject.id ? { ...x, name: n } : x))); }}>Rename</button>
              <button className="cm-btn ghost" onClick={() => { if (window.confirm(`Delete the project “${curProject.name}”? Its chats stay in Recents.`)) { saveProjects(projects.filter((x) => x.id !== curProject.id)); history.filter((h) => h.project === curProject.id).forEach((h) => patchChat(h.id, { project: undefined })); setView("projects"); } }}>Delete</button>
              <button className="cm-btn" onClick={() => startNew(curProject.id)}><Ico n="new" />New chat</button></div>
            <div className="cm-plist">{rows.filter((r) => r.project === curProject.id).map((r) => <button key={r.id} onClick={r.open}><b>{r.title}</b><small>{ago(r.at)}</small></button>)}
              {!rows.some((r) => r.project === curProject.id) && <p className="cm-empty big">No chats here yet. Start one, or move a chat in from the ⋯ menu in the sidebar.</p>}</div>
          </div>)
        : <>
        <div className={"cm-thread" + (!s.msgs.length ? " empty" : "")} ref={threadRef}>
          {!s.msgs.length && (
            <div className="cm-hello">
              <img src="/burrow-mark.svg" alt="" width={44} height={44} />
              <h1>Upload your product image or link to start</h1>
            </div>
          )}
          {s.msgs.map((m) => (
            <div key={m.id} className={"cm-msg " + m.role}>
              <div className="cm-body">
                {m.role === "user" ? (<>{m.img && <img className="cm-uimg" src={m.img} alt="" />}{m.imgs && <div className="cm-uimgs">{m.imgs.map((x, j) => <img key={j} className="cm-uimg" src={x} alt="" />)}</div>}{m.text && <p className="cm-bubble">{m.text}</p>}</>) : (<>
                  {m.kind === "thinking" ? <p className="cm-think"><span className="cm-dots"><i /><i /><i /></span>{m.text}</p> : m.text ? <p className={"cm-text" + (m.kind === "text" && m.tone ? " " + m.tone : "")}>{md(m.text)}</p> : null}
                  {m.kind === "text" && m.chips && <div className="cm-goal">{m.chips.map((c) => <button key={c} onClick={() => chip(c)} disabled={!!busy}>{c}</button>)}</div>}
                  {m.kind === "product" && m.id === lastProductId && productCard()}
                  {m.kind === "logo" && <div className="cm-card cm-logoask">
                    {m.done ? <p className="cm-logo-done">{m.done === "none" ? "No logo on the ads." : <><img src={proxied(m.done)} alt="" /> Using this logo.</>}</p> : <>
                      <div className="cm-logo-opts">{m.logos.map((l) => <button key={l} type="button" onClick={() => pickLogo(m, l)} title="Use this logo"><span><img src={proxied(l)} alt="Logo option" /></span><span className="dk"><img src={proxied(l)} alt="" /></span><b>This one</b></button>)}</div>
                      <div className="cm-logo-act"><button type="button" onClick={() => logoRef.current?.click()}>Upload the right one</button>{m.logos.length > 0 && <button type="button" className="ghost" onClick={() => noLogo(m)}>No logo</button>}</div>
                    </>}
                  </div>}
                  {m.kind === "kit" && <div className="cm-card cm-kit">{m.items.map((p2) => <button key={p2.handle} onClick={() => pickKit(p2)}><img src={proxied(p2.image)} alt="" loading="lazy" /><span>{shortName(p2.title)}</span>{p2.price != null && <small>{rupee(p2.price)}</small>}</button>)}</div>}
                  {m.kind === "prep" && <PrepCard m={m} busy={!!busy} start={prepRef.current} font={brandFont} onGo={(o) => runIdeaWith(m.idea, o, m.id)} />}
                  {m.kind === "comps" && <Comps m={m} busy={!!busy} latest={m.id === lastGridId} onPick={likeThis} onMore={() => moreComps(m)} />}
                  {m.kind === "ideas" && <Ideas m={m} busy={!!busy} render={(x, hook) => { const w = wordsFor(x), k = (x.fields.find((f) => /^(headline|title|hook|hl|big|quote|line)$/i.test(f.key)) || x.fields.find((f) => /head|title/i.test(f.key)))?.key; return renderAd(x, { ...base, t: k && hook ? { ...w, [k]: hook } : w, lang: s.lang }, "4:5"); }} onPick={runIdea} onMore={moreIdeasNow} latest={m.id === lastIdeasId} withProduct={!!s.product.image} />}
                  {m.kind === "picks" && <Picks real={premium && !!info?.remix} m={m} current={s.tplId} busy={!!busy} onPick={(id) => { const tp = templateById(id); if (!tp) return; chosen.current = id; up({ pick: id }); runIdea({ tplId: id, title: tp.name, angle: tp.why || "", hook: "", why: tp.why || "", seen: "", stage: tp.stage, usesPrice: false } as Idea); }} render={(x) => renderAd(x, { ...base, t: wordsFor(x), lang: s.lang }, x.size || "4:5")} />}
                  {m.kind === "text" && m.img && <img className="cm-picked" src={m.img} alt="The static you picked" />}
                  {m.kind === "text" && m.cuts && <div className="cm-cuts">
                    {[["Your product", premium && info?.remix ? proxied(s.product.image) : cuts[s.product.image]], ["Free gift", s.gift && !(premium && info?.remix) ? gifts[s.product.image] : ""], ["Your logo", s.brand.logo ? logos[s.brand.logo] || proxied(s.brand.logo) : ""]].filter(([l, v], i) => v || i === 0).map(([l, v]) => <figure key={l}>{v ? <img src={v} alt={l} /> : <span className="cm-spin" />}<figcaption>{v ? l : "Cutting out your product…"}</figcaption></figure>)}
                  </div>}
                  {m.kind === "picker" && <Picker m={m} current={s.tplId} onPick={pickTemplate} render={(x) => renderAd(x, { ...base, t: wordsFor(x), lang: s.lang }, "4:5")} />}
                  {m.kind === "ad" && adCard(m, m.id === lastAdId)}
                  {m.kind === "design" && designCard(m, m.id === lastDesign?.id)}
                  {m.kind === "shot" && shotCard(m, m.id === lastShot?.id)}
                  {m.kind === "images" && (m.imgs.length ? <div className="cm-imgs">{m.imgs.map((x, j) => <figure key={j}><img src={proxied(x.src)} alt={x.label} loading="lazy" /><figcaption><span>{x.label}</span><button onClick={() => saveImg(x.src, `${s.brand.name}-studio-${j + 1}.png`)} aria-label="Download"><Ico n="down" /></button></figcaption></figure>)}</div> : <p className="cm-fine left">These images were made in Studio and aren't in this browser anymore.</p>)}
                </>)}
              </div>
            </div>
          ))}
          {(busy === "photo" || busy === "design") && (() => {
            const z: Size = waitZ || (busy === "photo" ? (mode === "photo" ? lastShot?.aspect || "1:1" : s.size) : lastDesign?.aspect || (s.size === "4:5" ? "1:1" : s.size));
            const [rw, rh] = z === "1:1" ? [1, 1] : z === "4:5" ? [4, 5] : [9, 16];
            const width = Math.round(Math.min(tw - 40, 520, (vh * 0.5) * (rw / rh)));
            return <div className="cm-msg bot"><div className="cm-body"><WaitBox width={width} ratio={rw / rh} label={busy === "photo" ? "Creating photo" : "Creating image"} onScore={(n) => { gameScore.current = n; }} /></div></div>;
          })()}
          <div ref={endRef} className="cm-end" />
        </div>

        <div className={"cm-dock" + (!s.msgs.length ? " mid" : "")}>
          {suggestions.length > 0 && <div className="cm-sugg" onWheel={sideways}>{suggestions.map((x) => <button key={x} onClick={() => (x === "📎 Upload a photo" ? fileRef.current?.click() : x === "🗂️ Browse formats" ? (location.href = "/templates") : chip(x.replace(/^Try an example: /, "")))} disabled={!!busy}>{x.replace(/^[^\p{L}\p{N}]+\s*/u, "")}</button>)}</div>}
          <form className={"cm-composer" + (dropOn ? " drop" : "")} onSubmit={(e) => { e.preventDefault(); send(input); }}
            onDragOver={(e) => { if ([...e.dataTransfer.items].some((x) => x.kind === "file")) { e.preventDefault(); setDropOn(true); } }} onDragLeave={() => setDropOn(false)}
            onDrop={(e) => { e.preventDefault(); setDropOn(false); addFiles([...e.dataTransfer.files]); }}>
            {att.length > 0 && <div className="cm-att">{att.map((x, k) => <span key={k}><img src={x} alt="" /><button type="button" aria-label="Remove this photo" onClick={() => setAtt(att.filter((_, n) => n !== k))}>✕</button></span>)}</div>}
            {scenesOpen && (() => {
              const lsc: Scene[] = LISTINGS.map((l) => ({ id: "ls-" + l.id, name: l.name, group: "Rooms", ask: "", fits: l.fits, thumb: "", tint: l.tint }));
              const psc: Scene[] = PROP_SCENES.map((l) => ({ id: "pp-" + l.id, name: l.name, group: "Props", ask: "", fits: l.fits, thumb: "", tint: l.colors[0][1], colors: l.colors.map((c) => c[0]) }));
              if (fluxOn) { psc.forEach((x) => (x.group = "Props")); lsc.forEach((x) => (x.group = "Rooms")); }
              // the category tabs first, with this product's own category at the very front
              const kind = sceneKind(`${s.product.name} ${s.about}`), own = kind ? CAT_GROUP[kind] : "";
              const cats = own ? [own, ...CAT_GROUPS.filter((x) => x !== own)] : CAT_GROUPS;
              const all = [...psc, ...lsc, ...scenesFor(sceneCat)], groups = [...cats, ...(sceneCat ? ["For you"] : []), "Props", "Rooms", "All", ...SCENE_GROUPS];
              const g = groups.includes(sceneGroup) ? sceneGroup : own || (sceneCat ? "For you" : "Props");
              const list = g === "For you" ? all.filter((x) => x.fits.includes(sceneCat)).concat(all.filter((x) => !x.fits.length)) : g === "All" ? all : all.filter((x) => x.group === g);
              const max = att.length ? 1 : 4;
              const toggle = (id: string) => setScenePick((p) => p.includes(id) ? p.filter((x) => x !== id) : max === 1 ? [id] : p.length >= max ? p : [...p, id]);
              const picked = scenePick.map((id) => all.find((x) => x.id === id)!).filter(Boolean);
              return <div className="cm-view cm-scn-wrap" onClick={(e) => { if (e.target === e.currentTarget) setScenesOpen(false); }}>
                <div className="cm-scn" role="dialog" aria-label="Pick a scene">
                  <div className="cm-scn-h"><b>Pick a scene</b><span>Each scene is one photo of your product{max > 1 ? " · pick up to 4, or 2 to mix" : ""}</span><button type="button" className="cm-ib" onClick={() => setScenesOpen(false)} aria-label="Close">✕</button></div>
                  <div className="cm-scn-tabs">{groups.map((x) => <button type="button" key={x} className={x === g ? "on" : ""} onClick={() => setSceneGroup(x)}>{x}</button>)}</div>
                  <div className="cm-scn-grid">{list.map((x) => <button type="button" key={x.id} className={"cm-scn-c" + (scenePick.includes(x.id) ? " on" : "")} onClick={() => toggle(x.id)} style={{ background: x.tint }}>
                    <img src={x.id.startsWith("ls-") ? `/statics/listing/${x.id.slice(3)}-thumb.webp` : x.id.startsWith("pp-") ? `/statics/props/${x.id.slice(3)}-thumb.webp` : `/api/scenes/${x.id}`} alt="" loading="lazy" onError={(e) => { (e.target as HTMLImageElement).style.visibility = "hidden"; }} />
                    <span>{x.name}</span>{scenePick.includes(x.id) && <i>{scenePick.indexOf(x.id) + 1}</i>}
                  </button>)}</div>
                  {picked.some((x) => x.colors?.length) && <div className="cm-scn-cols">{picked.filter((x) => x.colors?.length).map((x) => <div key={x.id}><b>{x.name}</b><span>{[...x.colors!, "brand colour"].map((c) => { const v = c === "brand colour" ? s.brand.primary : x.id.startsWith("pp-") ? propById(x.id.slice(3))?.colors.find((k) => k[0] === c)?.[1] || colorOf(c) : colorOf(c); const on = (sceneCol[x.id] || x.colors![0]) === (c === "brand colour" ? brandWord(s.brand.primary) : c); return <button type="button" key={c} className={on ? "on" : ""} title={c} aria-label={c} onClick={() => setSceneCol((m) => ({ ...m, [x.id]: c === "brand colour" ? brandWord(s.brand.primary) : c }))} style={{ background: v }} />; })}</span><small>{sceneCol[x.id] || x.colors![0]}</small></div>)}</div>}
                  <div className="cm-scn-opts">
                    {picked.length === 2 && !picked.some((x) => isFree(x.id)) && <label><input type="checkbox" checked={sceneMix} onChange={(e) => setSceneMix(e.target.checked)} /> Mix both scenes into one photo</label>}
                    {fluxOn ? <p className="cm-scn-note">Your real product is shot in each scene.</p> : picked.length > 0 && picked.every((x) => isFree(x.id)) ? <p className="cm-scn-note">Your real product, cut out and placed big and sharp in the scene.</p> : <>
                    {!fluxOn && <div className="cm-scn-way" role="radiogroup" aria-label="How to shoot">
                      <button type="button" role="radio" aria-checked={sceneWay === "full"} className={sceneWay === "full" ? "on" : ""} onClick={() => { setSceneWay("full"); try { localStorage.setItem("ms-scene-way2", "full"); } catch { /* ignore */ } }}><b>Real photo shoot</b><small>{pEngine === "cloudflare" ? "Your real product, re-shot in the scene" : "Your photo model re-shoots your product in the scene"}</small></button>
                      <button type="button" role="radio" aria-checked={sceneWay === "place"} className={sceneWay === "place" ? "on" : ""} onClick={() => { setSceneWay("place"); try { localStorage.setItem("ms-scene-way2", "place"); } catch { /* ignore */ } }}><b>Quick paste</b><small>AI draws only the empty scene once and your real cut-out stands in it. Reused after</small></button>
                    </div>}
                    {sceneWay === "place" && !fluxOn && <label><input type="checkbox" checked={sceneSoft} onChange={(e) => { setSceneSoft(e.target.checked); try { localStorage.setItem("ms-scene-soft2", e.target.checked ? "1" : "0"); } catch { /* ignore */ } }} /> Soft blurred background (listing look)</label>}
                    </>}
                  </div>
                  <div className="cm-scn-f"><small>{picked.length ? picked.map((x) => x.name).join(sceneMix && picked.length === 2 ? " + " : " · ") : "Tap a scene"}</small><button type="button" disabled={!picked.length || !!busy} onClick={() => runScenes(picked)}>{sceneMix && picked.length === 2 ? "Shoot the mix" : picked.length > 1 ? `Shoot ${picked.length} photos` : "Shoot this scene"}</button></div>
                </div>
              </div>;
            })()}
            <input ref={logoRef} type="file" accept="image/png,image/svg+xml,image/webp,image/jpeg" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) logoFile(f); e.target.value = ""; }} />
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={async (e) => { const fs = [...(e.target.files || [])]; e.target.value = ""; if (refPick.current && fs[0]) { useImages([await shrink(await fileToData(fs[0]), 1600, 0.92)], ""); return; } addFiles(fs); }} />
            <label className="sr" htmlFor="cm-input">Message</label>
            <textarea id="cm-input" rows={1} value={input} placeholder={!hasProduct ? "Paste your product link, or upload its image" : mode === "photo" ? (lastShot ? "What should change?" : "Describe the shot, e.g. beige backdrop, minimal props") : "What should change?"} onChange={(e) => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(200, e.target.scrollHeight) + "px"; }} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }} />
            <div className="cm-cbar">
              <button type="button" className="cm-ib" onClick={() => fileRef.current?.click()} aria-label="Add photos" title="Add photos (or paste / drop)"><Ico n="plus" /></button>
              <div className="cm-pk" data-pop>
                <button type="button" className="cm-pk-b" onClick={() => setPop(pop === "mode" ? "" : "mode")} disabled={!!busy}><Ico n={curMode[3]} />{curMode[1]}<Ico n="chev" /></button>
                {pop === "mode" && <div className="cm-menu up wide">{MODES.map(([k, l, d, ic]) => <button key={k} className="cm-opt" onClick={() => { setMode(k); setPop(""); }}><Ico n={ic} /><span><b>{l}</b><small>{d}</small></span>{mode === k && <Ico n="check" />}</button>)}</div>}
              </div>
              <span className="cm-grow" />
              {mode === "photo" && <button type="button" className="cm-pk-b" onClick={() => setScenesOpen(true)} disabled={!!busy} title="Ready-made scenes"><Ico n="img" />Scenes</button>}
              {engList.length > 0 && <div className="cm-pk" data-pop>
                <button type="button" className="cm-pk-b quiet" onClick={() => setPop(pop === "model" ? "" : "model")}>{engName(curEng)}<Ico n="chev" /></button>
                {pop === "model" && <div className="cm-menu up wide right">{engList.map((en) => <button key={en} className="cm-opt" onClick={() => pickEng(en)}><span><b>{engName(en)}</b>{engDesc(en) && <small>{engDesc(en)}</small>}</span>{curEng === en && <Ico n="check" />}</button>)}</div>}
              </div>}
              {voiceOk && <button type="button" className={"cm-ib" + (listening ? " rec" : "")} onClick={toggleVoice} aria-label={listening ? "Stop recording" : "Speak"} title={listening ? "Stop" : "Speak (English or Hinglish)"}><Ico n={listening ? "stop" : "mic"} /></button>}
              <button className="cm-send" disabled={(!input.trim() && !att.length) || !!busy} aria-label="Send">{busy ? <span className="cm-spin" /> : <Ico n="up" />}</button>
            </div>
          </form>
          <p className="cm-fine">{mode === "template" ? "Templates are drawn in code, so prices and spelling are always right." : "AI can get words wrong. Check before you post."}</p>
        </div>
        </>}
      </section>

      {/* ── search ── */}
      {search != null && (
        <div className="cm-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) setSearch(null); }}>
          <div className="cm-search" role="dialog" aria-label="Search chats">
            <div className="cm-search-in"><Ico n="search" /><input autoFocus value={search} placeholder="Search chats" onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && found[0]) { found[0].open(); setSearch(null); } }} /><button className="cm-ib" onClick={() => setSearch(null)} aria-label="Close">✕</button></div>
            <div className="cm-search-l">
              <button onClick={() => { startNew(); setSearch(null); }}><Ico n="new" /><b>New chat</b></button>
              {found.map((r) => <button key={r.id} onClick={() => { r.open(); setSearch(null); }}><Ico n="chat" /><b>{r.title}</b><small>{day(r.at)}</small></button>)}
              {!found.length && <p className="cm-empty">No chats match “{search}”.</p>}
            </div>
          </div>
        </div>
      )}
      {viewer && (() => { const v = viewer.list[viewer.i]; const inChat = s.msgs.some((m) => m.id === v.id); const last = v.kind === "design" ? lastDesign?.id === v.id : lastShot?.id === v.id; return (
        <div className="cm-view" role="dialog" aria-label="Image" onMouseDown={(e) => { if (e.target === e.currentTarget) setViewer(null); }}>
          <div className="cm-view-top">
            <p>{v.caption}</p>
            <div className="cm-view-act">
              {inChat && v.kind === "design" && <button onClick={() => { setViewer(null); setDEdit(null); setFix({ swaps: [], id: last ? undefined : v.id }); }}><Ico n="type" />Edit text</button>}
              {inChat && v.kind === "shot" && <button onClick={() => { setViewer(null); photoToAd(v.src); }}><Ico n="wand" />Make an ad</button>}
              {!inChat && v.chat && <button onClick={() => { const h = history.find((x) => x.id === v.chat); setViewer(null); if (h) restore(h); }}><Ico n="chat" />Open chat</button>}
              <button onClick={() => copyImg(v.src)}><Ico n="copy" />Copy</button>
              <button onClick={() => saveImg(v.src, `${s.brand.name}-${v.id}.png`)}><Ico n="down" />Download</button>
              <button className="x" onClick={() => setViewer(null)} aria-label="Close">✕</button>
            </div>
          </div>
          <div className="cm-view-stage" onMouseDown={(e) => { if (e.target === e.currentTarget) setViewer(null); }}>
            {viewer.i > 0 && <button className="cm-view-nav l" onClick={() => setViewer({ ...viewer, i: viewer.i - 1 })} aria-label="Previous">‹</button>}
            <img src={v.src} alt={v.caption} />
            {viewer.i < viewer.list.length - 1 && <button className="cm-view-nav r" onClick={() => setViewer({ ...viewer, i: viewer.i + 1 })} aria-label="Next">›</button>}
          </div>
          {viewer.list.length > 1 && <div className="cm-view-thumbs">{viewer.list.map((x, k) => <button key={x.id + k} className={k === viewer.i ? "on" : ""} onClick={() => setViewer({ ...viewer, i: k })}><img src={x.src} alt="" /></button>)}</div>}
        </div>); })()}
      {note && <div className="cm-note" role="status">{note}</div>}
    </div>
  );
}

// Every picture made in any chat: AI ads and product photos (kept in this browser)
type LibPic = { id: string; src: string; caption: string; kind: "design" | "shot"; chat?: string };
function Library({ sessions, onView, onCopy, onSave }: { sessions: Session[]; onView: (list: LibPic[], i: number) => void; onCopy: (src: string) => void; onSave: (src: string, name: string) => void }) {
  type It = { id: string; chat: string; title: string; img: string; at: number; kind: "design" | "shot" };
  const items: It[] = sessions.flatMap((ss) => ss.msgs.filter((m): m is Extract<Msg, { kind: "design" | "shot" }> => m.role === "bot" && (m.kind === "design" || m.kind === "shot")).map((m) => ({ id: m.id, chat: ss.id, title: ss.title, img: m.img, at: ss.at, kind: m.kind })));
  const [imgs, setImgs] = useState<Record<string, string>>({});
  useEffect(() => {
    let live = true;
    items.filter((x) => !x.img && !imgs[x.id]).forEach((x) => getImage(x.id).then((v) => { if (live && v) setImgs((o) => ({ ...o, [x.id]: v })); }));
    return () => { live = false; };
  }, [sessions.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = items.map((x) => ({ ...x, img: x.img || imgs[x.id] || "" })).filter((x) => x.img);
  return (
    <div className="cm-page">
      <div className="cm-page-h"><h2>Library</h2><small>{shown.length} {shown.length === 1 ? "image" : "images"}</small></div>
      {!shown.length && <p className="cm-empty big">Every AI ad and product photo you make shows up here.</p>}
      <div className="cm-lib">{shown.map((x) => (
        <figure key={x.id}>
          <button className="cm-lib-img" onClick={() => onView(shown.map((y) => ({ id: y.id, src: y.img, caption: y.title, kind: y.kind, chat: y.chat })), shown.indexOf(x))} title={`Open “${x.title}”`}><img src={x.img} alt={x.title} loading="lazy" /></button>
          <figcaption><span>{x.title}</span><button onClick={() => onCopy(x.img)} aria-label="Copy"><Ico n="copy" /></button><button onClick={() => onSave(x.img, `${x.title}-${x.id}.png`)} aria-label="Download"><Ico n="down" /></button></figcaption>
        </figure>))}</div>
    </div>
  );
}

// Small line icons (Lucide-style), so the page doesn't rely on emoji
const ICONS: Record<string, string> = {
  side: "M3 5h18v14H3zM9 5v14", new: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z", search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", img: "M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", tool: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
  dots: "M5 12h.01M12 12h.01M19 12h.01", pin: "M12 17v5M9 3h6l-1 6 4 4H6l4-4z", type: "M4 7V5h16v2M9 19h6M12 5v14", trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4", moon: "M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z", doc: "M6 2h9l5 5v15H6zM14 2v6h6", out: "M15 4h4v16h-4M10 17l5-5-5-5M15 12H3",
  down: "M12 3v12M7 10l5 5 5-5M5 21h14", copy: "M9 9h11v11H9zM5 15H4V4h11v1", wand: "M15 4V2M15 10V8M11 6h2M17 6h2M3 21l12-12", redo: "M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5",
  plus: "M12 5v14M5 12h14", chev: "M6 9l6 6 6-6", check: "M5 12l5 5L20 7", mic: "M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM19 11a7 7 0 0 1-14 0M12 18v3", stop: "M7 7h10v10H7z",
  up: "M12 19V5M5 12l7-7 7 7", camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z", chat: "M4 5h16v11H8l-4 4z",
};
function Ico({ n }: { n: string }) {
  return <svg className="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[n] || ""} /></svg>;
}

// Format picker inside a chat message. Top-level so its tab state survives re-renders.
function Picker({ m, current, onPick, render }: { m: Extract<Msg, { kind: "picker" }>; current: string; onPick: (id: string) => void; render: (x: Template) => string }) {
  const [st, setSt] = useState<Stage | "all">(m.stage);
  const list = templates.filter((x) => (m.only ? m.only.includes(x.id) : st === "all" || x.stage === st));
  return (
    <div className="cm-card cm-pick">
      {!m.only && <div className="cm-seg small">{(["all", "tofu", "mofu", "bofu"] as const).map((z) => <button key={z} className={st === z ? "on" : ""} onClick={() => setSt(z)}>{z === "all" ? "All" : z.toUpperCase()}</button>)}</div>}
      <div className="cm-rail" onWheel={sideways}>{list.map((x) => (
        <button key={x.id} className={"cm-tpl" + (x.id === current ? " on" : "")} onClick={() => onPick(x.id)}>
          <AdFrame html={render(x)} w={1080} h={1350} width={132} />
          <span>{x.name}</span><i className={"cm-st " + x.stage}>{x.stage.toUpperCase()}</i>
        </button>))}</div>
    </div>
  );
}

// The library layouts that suit their product, drawn with it (free, in code), two per funnel stage
function Picks({ m, current, busy, onPick, render, real }: { m: Extract<Msg, { kind: "picks" }>; current: string; busy: boolean; onPick: (id: string) => void; render: (x: Template) => string; real?: boolean }) {
  return (
    <div className="cm-card cm-pick cm-picks">
      <div className="cm-rail" onWheel={sideways}>{m.ids.map((id) => {
        const x = templateById(id); if (!x) return null;
        const [w, h] = DIMS[x.size || "4:5"];
        const st = x.libStage || x.stage;
        return (
          <button key={id} className={"cm-tpl" + (id === current ? " on" : "")} onClick={() => onPick(id)} disabled={busy}>
            {real && x.thumb ? <img className="cm-tpl-real" src={x.thumb} alt="" style={{ width: 168, height: Math.round(168 * h / w), objectFit: "cover", borderRadius: 10, display: "block" }} /> : <AdFrame html={render(x)} w={w} h={h} width={168} />}
            <span>{x.name}</span><i className={"cm-st cm-st-in " + (st === "festive" ? "bofu" : st)}>{st === "festive" ? "FESTIVE" : st.toUpperCase()}</i>
          </button>
        );
      })}</div>
    </div>
  );
}

// Ad ideas for their product: the format, the angle, the headline and why it works (with what was seen where)
function PrepCard({ m, busy, start, font, onGo }: { m: Extract<Msg, { kind: "prep" }>; busy: boolean; start: { offer: string; font: "tpl" | "brand" }; font: string; onGo: (o: { offer: string; font: "tpl" | "brand" }) => void }) {
  const first = start.offer && (start.offer === "none" || m.offers.includes(start.offer)) ? start.offer : m.offers[0] || "none";
  const [offer, setOffer] = useState(first);
  const [mine, setMine] = useState(start.offer && start.offer !== "none" && !m.offers.includes(start.offer) ? start.offer : "");
  const [fnt, setFnt] = useState<"tpl" | "brand">(start.font);
  if (m.done) return <div className="cm-card cm-prep"><p className="cm-fine">{m.done}</p></div>;
  const pick = offer === "mine" ? mine.trim() : offer;
  return (
    <div className="cm-card cm-prep">
      <p className="cm-prep-h">Offer line</p>
      <div className="cm-prep-row">
        {m.offers.map((x) => <button key={x} type="button" className={offer === x ? "on" : ""} onClick={() => setOffer(x)}>{x}</button>)}
        <button type="button" className={offer === "mine" ? "on" : ""} onClick={() => setOffer("mine")}>My own offer</button>
        <button type="button" className={offer === "none" ? "on" : ""} onClick={() => setOffer("none")}>No price</button>
      </div>
      {offer === "mine" && <input className="cm-prep-in" value={mine} onChange={(e) => setMine(e.target.value)} placeholder="e.g. Buy 2, get 1 free" maxLength={60} autoFocus />}
      <p className="cm-prep-h">Font</p>
      <div className="cm-prep-row">
        <button type="button" className={fnt === "tpl" || !font ? "on" : ""} onClick={() => setFnt("tpl")}>The template's font</button>
        <button type="button" className={fnt === "brand" && font ? "on" : ""} disabled={!font} onClick={() => setFnt("brand")} title={font ? "" : "I couldn't find a font on your website"}>{font ? <>My brand's font: <span style={{ fontFamily: `"${font}", sans-serif` }}>{font}</span></> : "My brand's font (not found on your site)"}</button>
      </div>
      <button type="button" className="cm-prep-go" disabled={busy || (offer === "mine" && !mine.trim())} onClick={() => onGo({ offer: pick || "none", font: font ? fnt : "tpl" })}>Make it</button>
    </div>
  );
}

function Ideas({ m, busy, render, onPick, onMore, latest, withProduct }: { m: Extract<Msg, { kind: "ideas" }>; busy: boolean; render: (x: Template, hook: string) => string; onPick: (x: Idea) => void; onMore: () => void; latest: boolean; withProduct: boolean }) {
  // a grid of the templates themselves, made with their product: one short name each, the reasoning only on hover
  return (
    <div className="cm-card cm-ideas">
      <div className="cm-idea-grid">{m.ideas.map((x) => {
        const tp = templateById(x.tplId); if (!tp) return null;
        return (
          <button key={x.tplId + x.title} className="cm-idea2" onClick={() => onPick(x)} disabled={busy} title={[x.hook, x.why, x.seen ? `Made for ${x.seen}` : ""].filter(Boolean).join(" · ")}>
            {withProduct || !tp.thumb ? <AdFrame html={render(tp, x.hook)} w={1080} h={1350} width={132} /> : <img className="cm-idea-img" src={tp.thumb} alt="" loading="lazy" />}
            <b>{x.hook ? x.title : tp.name}</b>
            <small className="cm-idea-tag">{x.why ? x.why.replace(/\.$/, "") : x.seen ? `Made for ${x.seen}` : "Works for any product"}</small>
          </button>
        );
      })}</div>
      {m.loading && <p className="cm-fine cm-idea-wait"><span className="cm-dots" aria-hidden="true"><i /><i /><i /></span> Thinking of ideas that suit your product…</p>}
      {!m.loading && latest && <div className="cm-idea-more">
        <button type="button" onClick={onMore} disabled={busy}>Show 12 more</button>
      </div>}
    </div>
  );
}

// Ads running right now for the same kind of product: the ad, the brand running it, and how long it has run
function Comps({ m, busy, latest, onPick, onMore }: { m: Extract<Msg, { kind: "comps" }>; busy: boolean; latest: boolean; onPick: (a: CompAd) => void; onMore: () => void }) {
  if (m.loading) return <div className="cm-card cm-ideas"><p className="cm-fine cm-idea-wait"><span className="cm-dots" aria-hidden="true"><i /><i /><i /></span> Reading Meta's Ad Library…</p></div>;
  return (
    <div className="cm-card cm-ideas">
      <div className="cm-idea-grid">{m.ads.slice(0, m.shown).map((a) => (
        <button key={a.id} className="cm-idea2 cm-comp" onClick={() => onPick(a)} disabled={busy} title={[a.title, a.text].filter(Boolean).join(" · ")}>
          <img className="cm-idea-img" src={proxied(a.img)} alt={`${a.brand} ad`} loading="lazy" onError={(e) => { (e.target as HTMLImageElement).style.visibility = "hidden"; }} />
          <b>{a.brand}</b>
          <small className="cm-idea-tag">{a.days > 1 ? `Running ${a.days} days` : "Started today"}</small>
        </button>
      ))}</div>
      {latest && <div className="cm-idea-more">
        <button type="button" onClick={onMore} disabled={busy}>Show 12 more</button>
      </div>}
    </div>
  );
}
