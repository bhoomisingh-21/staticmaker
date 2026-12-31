// POST /api/lab/remix → one "Remix this template" test picture: the template's own picture redrawn with the
// real product and no words, on a chosen model, with what it really cost. Owner only (OPENAI_ALLOWED_EMAILS),
// because every call spends money on the site's own keys. GET → which models are set up.
import { NextResponse } from "next/server";
import { COOKIE, authOff, readSession } from "@/lib/auth/session";
import { guard } from "@/lib/maker/serverInputs";
import { SPECS } from "@/lib/statics/specs";
import { fluxPrompt, remixPrompt, remixUsesPlate, USD_INR } from "@/lib/statics/remix";
import { labEngines, labRemix, type LabEngine } from "@/lib/ai/remixLab";
import type { Aspect, InImage } from "@/lib/ai/imageEngines";

export const runtime = "nodejs";
export const maxDuration = 300;

async function owner(req: Request): Promise<string | null> {
  if (authOff()) return null;
  const allow = (process.env.OPENAI_ALLOWED_EMAILS || "").split(/[,;\s]+/).map((x) => x.replace(/["'<>]/g, "").trim().toLowerCase()).filter(Boolean);
  if (!allow.length) return "Add your email to OPENAI_ALLOWED_EMAILS in Vercel first: this test spends money on your keys.";
  const cookie = (req.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1);
  const user = await readSession(cookie);
  if (!user) return "Sign in to Burrow first (with the email in OPENAI_ALLOWED_EMAILS).";
  return allow.includes((user.email || "").toLowerCase()) ? null : "This test page is only for the site owner.";
}

export async function GET(req: Request) {
  const no = await owner(req);
  return NextResponse.json({ engines: labEngines(), owner: !no, why: no || "" });
}

export async function POST(req: Request) {
  const g = guard(req, 1); if (g) return NextResponse.json({ error: g }, { status: 429 });
  const no = await owner(req); if (no) return NextResponse.json({ error: no }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const engine = String(b.engine || "") as LabEngine;
  if (!labEngines().includes(engine)) return NextResponse.json({ error: "That model isn't set up on this site." }, { status: 400 });
  const sp = SPECS.find((s) => s.id === String(b.tpl || ""));
  if (!sp) return NextResponse.json({ error: "Unknown template." }, { status: 400 });
  const refs: InImage[] = (Array.isArray(b.refs) ? b.refs : []).slice(0, 3).map((x: unknown) => /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(x || ""))).filter((m: RegExpExecArray | null): m is RegExpExecArray => !!m && m[2].length < 3_000_000).map((m: RegExpExecArray) => ({ mime: m[1], b64: m[2] }));
  if (!refs.length) return NextResponse.json({ error: "Add at least one product photo." }, { status: 400 });
  // the template's own picture (or its empty background, for designed templates) from this site
  const path = remixUsesPlate(sp) ? `/statics/plate/${sp.id}.webp` : `/statics/full/${sp.id}.webp`;
  const tr = await fetch(new URL(path, req.url)).catch(() => null);
  if (!tr || !tr.ok) return NextResponse.json({ error: "Couldn't read the template picture." }, { status: 502 });
  const tplImg: InImage = { mime: "image/webp", b64: Buffer.from(await tr.arrayBuffer()).toString("base64") };
  const name = String(b.product || "the product").slice(0, 120);
  const prompt = engine === "flux" ? fluxPrompt(sp, name) : remixPrompt(sp, name, refs.length);
  const t0 = Date.now();
  try {
    const out = await labRemix(engine, prompt, [tplImg, ...(engine === "flux" ? refs.slice(0, 1) : refs)], sp.size as Aspect);
    return NextResponse.json({ image: `data:${out.mime};base64,${out.b64}`, model: out.model, usd: out.usd, inr: out.usd * USD_INR, how: out.how, secs: Math.round((Date.now() - t0) / 1000) });
  } catch (e) {
    return NextResponse.json({ error: String((e as Error).message || e).slice(0, 300) }, { status: 502 });
  }
}
