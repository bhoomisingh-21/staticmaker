// POST /api/lab/check → does a remixed picture still show the SAME product? A free vision model compares the
// real product photo (left half) with the remix (right half) and scores it 0–10. Owner only, like /api/lab/remix.
import { NextResponse } from "next/server";
import { COOKIE, authOff, readSession } from "@/lib/auth/session";
import { guard } from "@/lib/maker/serverInputs";
import { groqVisionJson, hasGroq, visionJson } from "@/lib/ai/vision";
import { hasGemini } from "@/lib/ai/text";

export const runtime = "nodejs";
export const maxDuration = 60;

const PROMPT = `This image has two halves. LEFT: the real product photo. RIGHT: a new advert photo that should show the very same product.
Score from 0 to 10 how exactly the RIGHT half shows the SAME product design as the LEFT: outline and proportions, colours, the lid or top, the screen and what it shows, buttons and knobs, printed artwork. Ignore the background, light, angle, packaging and any advert text around the product.
Words PRINTED ON the product itself (a brand name, a label) must read exactly the same: if any are misspelled, garbled or made-up letters, the score is 4 at most, and say which word in diffs.
10 = the same design, 7 = small differences, 4 = clearly changed parts or garbled printed words, 0 = a different product.
Answer JSON only: {"score": 0-10, "diffs": ["short difference", ...]}`;
const schema = { type: "OBJECT", properties: { score: { type: "NUMBER" }, diffs: { type: "ARRAY", items: { type: "STRING" } } }, required: ["score", "diffs"] };

export async function POST(req: Request) {
  const g = guard(req, 0); if (g) return NextResponse.json({ error: g }, { status: 429 });
  if (!authOff()) {
    const allow = (process.env.OPENAI_ALLOWED_EMAILS || "").split(/[,;\s]+/).map((x) => x.replace(/["'<>]/g, "").trim().toLowerCase()).filter(Boolean);
    const cookie = (req.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
    const user = await readSession(cookie);
    if (!user || !allow.includes((user.email || "").toLowerCase())) return NextResponse.json({ error: "owner only" }, { status: 403 });
  }
  if (!hasGroq() && !hasGemini()) return NextResponse.json({ error: "no free vision model" }, { status: 501 });
  const b = await req.json().catch(() => ({}));
  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(String(b.image || ""));
  if (!m || m[2].length > 2_500_000) return NextResponse.json({ error: "bad image" }, { status: 400 });
  const im = { mime: m[1], b64: m[2] };
  type Out = { score?: number; diffs?: string[] };
  let out: Out | null = hasGroq() ? await groqVisionJson<Out>(PROMPT, im, 600).catch(() => null) : null;
  if (!out || typeof out.score !== "number") out = await visionJson<Out>(PROMPT, schema, im).catch(() => null);
  if (!out || typeof out.score !== "number") return NextResponse.json({ error: "no answer" }, { status: 502 });
  return NextResponse.json({ score: Math.max(0, Math.min(10, out.score)), diffs: (out.diffs || []).slice(0, 4).map((x) => String(x).slice(0, 80)) });
}
