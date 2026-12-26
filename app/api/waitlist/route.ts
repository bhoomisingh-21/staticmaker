// POST /api/waitlist { email, tool } → early access for burrow Ad Library / Ads Manager, saved in Supabase.
import { NextResponse } from "next/server";
import { guard } from "@/lib/maker/serverInputs";

const TOOLS = ["ad-library", "ads-manager"];

export async function POST(req: Request) {
  const no = guard(req, 0); if (no) return NextResponse.json({ error: no }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase().slice(0, 200);
  const tool = TOOLS.includes(b.tool) ? b.tool : "ad-library";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: "That email doesn't look right." }, { status: 400 });
  const url = process.env.BURROW_DB_URL || process.env.SUPABASE_URL, key = process.env.BURROW_DB_KEY || process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return NextResponse.json({ error: "Early access isn't open here yet. Email tryburrow@gmail.com and we'll add you." }, { status: 503 });
  const r = await fetch(`${url.replace(/\/$/, "")}/rest/v1/waitlist?on_conflict=email,tool`, {
    method: "POST",
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify({ email, tool, country: req.headers.get("x-vercel-ip-country") || null }),
    signal: AbortSignal.timeout(4000),
  }).catch(() => null);
  if (!r?.ok) { console.error("waitlist", r?.status, r ? (await r.text().catch(() => "")).slice(0, 200) : "network"); return NextResponse.json({ error: "Couldn't save that. Email tryburrow@gmail.com and we'll add you." }, { status: 502 }); }
  return NextResponse.json({ ok: true });
}
