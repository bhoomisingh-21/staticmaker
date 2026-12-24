// POST /api/tools/moodboard → reads an uploaded ad and builds a mood board for the user's product.
import type { NextRequest } from "next/server";
import { geminiJsonStrict } from "@/lib/ai/text";
import { clip, imagePart, list, runTool } from "@/lib/tools/common";
import { BOARD_FONTS, type Board } from "@/lib/tools/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const S = { type: "STRING" }, A = { type: "ARRAY", items: S };
const SCHEMA = {
  type: "OBJECT",
  properties: {
    read: S, mood: A, palette: { type: "ARRAY", items: { type: "OBJECT", properties: { hex: S, name: S, role: S }, required: ["hex", "name", "role"] } },
    headFont: S, headWhy: S, bodyFont: S, bodyWhy: S, sample: S, lighting: S, composition: S, background: S, props: A, textures: A,
    shots: { type: "ARRAY", items: { type: "OBJECT", properties: { title: S, idea: S }, required: ["title", "idea"] } },
    dos: A, donts: A, prompt: S,
  },
  required: ["read", "mood", "palette", "headFont", "bodyFont", "sample", "lighting", "composition", "background", "props", "textures", "shots", "dos", "donts", "prompt"],
};

export async function POST(req: NextRequest) {
  return runTool(req, "moodboard", async (b) => {
    const ref = imagePart(b.image);
    if (!ref) throw new Error("Upload the ad you like first (JPG, PNG or WebP).");
    const product = clip(b.product, 300), vibe = clip(b.vibe, 120);
    const prompt = `You are an art director for Indian D2C brands. The attached image is an ad the user likes. Study its visual language closely: colours, type, light, composition, props, textures, mood.
Then build a MOOD BOARD to make ads with the same feel for THEIR product: ${product || "their product (not given; keep it general)"}${vibe ? `. Extra vibe they want: ${vibe}` : ""}.
Adapt, don't copy: keep the feel, change what doesn't fit their product.

- read: 2 sentences on what makes the reference ad work visually
- mood: 5 mood words
- palette: 6 colours as hex (#RRGGBB) with a short name and role (background, accent, text, product pop...)
- headFont and bodyFont: pick ONLY from this list: ${BOARD_FONTS.join(", ")}. headWhy/bodyWhy: why, one line each. sample: a 4 to 7 word sample headline for their product in this style
- lighting, composition, background: one or two specific sentences each
- props: 6 props that fit their product; textures: 4 textures or surfaces
- shots: 6 shot ideas for their product (title 2 to 4 words, idea one sentence)
- dos: 4 rules to keep; donts: 4 things to avoid
- prompt: one detailed prompt (60 to 90 words) to generate a product photo in this style for their product, no text in the image`;
    const d = await geminiJsonStrict<Partial<Board>>(prompt, SCHEMA, 0.9, [ref]);
    const font = (f: unknown, dflt: string) => BOARD_FONTS.find((x) => x.toLowerCase() === String(f || "").toLowerCase()) || dflt;
    const out: Board = {
      read: clip(d.read, 400), mood: list(d.mood, 5, 30),
      palette: (d.palette || []).map((p) => ({ hex: /^#[0-9a-f]{6}$/i.test(String(p?.hex)) ? String(p.hex).toUpperCase() : "", name: clip(p?.name, 30), role: clip(p?.role, 40) })).filter((p) => p.hex).slice(0, 6),
      headFont: font(d.headFont, "Bricolage Grotesque"), headWhy: clip(d.headWhy, 160), bodyFont: font(d.bodyFont, "Inter"), bodyWhy: clip(d.bodyWhy, 160), sample: clip(d.sample, 60),
      lighting: clip(d.lighting, 300), composition: clip(d.composition, 300), background: clip(d.background, 300),
      props: list(d.props, 6, 50), textures: list(d.textures, 4, 50),
      shots: (d.shots || []).map((s) => ({ title: clip(s?.title, 40), idea: clip(s?.idea, 200) })).filter((s) => s.title).slice(0, 6),
      dos: list(d.dos, 4), donts: list(d.donts, 4), prompt: clip(d.prompt, 900),
    };
    if (out.palette.length < 3) throw new Error("The board didn't come back. Please try again.");
    return out;
  });
}
