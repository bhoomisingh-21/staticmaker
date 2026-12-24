// Close copies of each format: the same proven layout in a different colourway,
// like the same ad format run by different brands on the funnel board.
// Only looks that clearly change the ad are listed (checked by rendering every one).
import type { AdData, Brand, Template } from "./types";
import { contrast, isLight, mix, on } from "./kit";

export type Look = "dark" | "bold" | "pastel";
export const LOOKS: Record<Look, { name: string; brand: (b: Brand) => Brand }> = {
  dark: {
    name: "Dark",
    brand: (b) => {
      const paper = isLight(b.ink) ? "#141110" : mix(b.ink, "#000000", 0.25);
      const ink = isLight(b.paper) ? b.paper : "#FFFFFF";
      return { ...b, paper, ink };
    },
  },
  bold: {
    name: "Colour swap",
    brand: (b) => {
      const paper = b.primary;
      const ink = on(paper, b.ink, "#FFFFFF");
      // the accent has to stand out on the new background
      const primary = contrast(b.second, paper) >= 2 ? b.second : ink;
      return { ...b, paper, ink, primary, second: contrast(b.paper, paper) >= 1.6 ? b.paper : mix(paper, "#FFFFFF", 0.55) };
    },
  },
  pastel: {
    name: "Pastel",
    brand: (b) => ({ ...b, paper: mix(b.second, "#FFFFFF", 0.8), ink: isLight(b.ink) ? "#17110D" : b.ink }),
  },
};

export function lookOf(base: Template, look: Look): Template {
  const L = LOOKS[look];
  return {
    ...base,
    id: `${base.id}--${look}`,
    name: `${base.name} · ${L.name}`,
    base: base.id,
    look,
    render: (d: AdData, w: number, h: number) => base.render({ ...d, brand: L.brand(d.brand) }, w, h),
  } as Template;
}

// ── "Screenshot on a background" copies ──
// The format shown as a card floating on your brand colour or on a photo, with a headline above
// and a shop bar below: how most brands actually post native-looking ads.
import { esc, fit, logo, pad, photo as photoBg } from "./kit";
import { DIMS } from "./types";

export type Frame = "framed" | "onphoto";
const FRAME_NAME: Record<Frame, string> = { framed: "Framed", onphoto: "On a photo" };
const LINE = {
  tofu: { en: "Felt this? You're not alone 👇", hl: "Relate kiya? Tum akele nahi ho 👇" },
  mofu: { en: "Real people, real words 👇", hl: "Asli log, asli baatein 👇" },
  bofu: { en: "Don't miss this one 👇", hl: "Ye miss mat karna 👇" },
};

export function frameOf(base: Template, frame: Frame): Template {
  return {
    ...base,
    id: `${base.id}--${frame}`,
    name: `${base.name} · ${FRAME_NAME[frame]}`,
    base: base.id,
    look: frame,
    usesPhoto: frame === "onphoto" || base.usesPhoto,
    fields: [{ key: "frame", label: "Headline above the ad" }, ...base.fields, { key: "frameCta", label: "Button" }],
    sample: {
      en: { ...base.sample.en, frame: LINE[base.stage].en, frameCta: "Shop now" },
      hl: { ...base.sample.hl, frame: LINE[base.stage].hl, frameCta: "Abhi dekho" },
    },
    render: (d: AdData, w: number, h: number) => {
      const P = pad(w, h);
      const ratio = h / w;
      // the inner ad keeps its own proven proportions and is scaled into the box
      const [iw, ih] = ratio > 1.6 ? DIMS["4:5"] : DIMS["1:1"];
      const head = ratio < 1.1 ? 170 : 230, foot = ratio < 1.1 ? 96 : 120;
      const boxW = w - P.x * 2, boxH = h - P.t - P.b - head - foot - 40;
      const k = Math.min(boxW / iw, boxH / ih);
      const inner = base.render(d, iw, ih);
      // most formats already use the main colour, so the frame uses the second one (or the dark one)
      const bg = frame === "framed" ? (contrast(d.brand.second, d.brand.primary) >= 1.5 && contrast(d.brand.second, d.brand.paper) >= 1.3 ? d.brand.second : d.brand.ink) : "#000";
      const fg = frame === "framed" ? on(bg, d.brand.ink, "#FFFFFF") : "#FFFFFF";
      const line = d.t.frame ?? "";
      const cta = d.t.frameCta || "Shop now";
      const backdrop = frame === "onphoto"
        ? `${photoBg(d, "position:absolute;inset:0;width:100%;height:100%;filter:blur(6px) saturate(1.1);transform:scale(1.08)")}<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.25) 45%,rgba(0,0,0,.6))"></div>`
        : `<div style="position:absolute;inset:0;background:radial-gradient(circle at 80% 10%,${mix(bg, "#FFFFFF", 0.25)},${bg} 55%)"></div>`;
      const btnBg = frame === "framed" && contrast(bg, d.brand.ink) >= 3 ? d.brand.ink : d.brand.primary;
      return `<div class="ms${d.lang === "hi" ? " hi" : ""}" style="width:${w}px;height:${h}px;background:${bg};color:${fg}">
        ${backdrop}
        <div style="position:absolute;left:${P.x}px;right:${P.x}px;top:${P.t}px;height:${head}px;display:flex;align-items:center;justify-content:center;text-align:center">
          <p class="fd" style="font-size:${fit(line, ratio < 1.1 ? 64 : 76, 30)}px;line-height:1.02;letter-spacing:-.02em">${esc(line)}</p>
        </div>
        <div style="position:absolute;left:${(w - iw * k) / 2}px;top:${P.t + head + 20 + (boxH - ih * k) / 2}px;width:${iw * k}px;height:${ih * k}px;border-radius:${Math.round(34)}px;overflow:hidden;box-shadow:0 40px 80px -30px rgba(0,0,0,.6),0 0 0 6px rgba(255,255,255,.9)">
          <div style="width:${iw}px;height:${ih}px;transform:scale(${k});transform-origin:0 0">${inner}</div>
        </div>
        <div style="position:absolute;left:${P.x}px;right:${P.x}px;bottom:${P.b}px;height:${foot}px;display:flex;align-items:center;justify-content:space-between;gap:20px">
          <span style="display:flex;align-items:center">${logo(d, 50, fg)}</span>
          <span style="background:${btnBg};color:${on(btnBg)};border-radius:999px;padding:20px 40px;font-weight:800;font-size:34px">${esc(cta)} →</span>
        </div>
      </div>`;
    },
  } as Template;
}
