// POST /api/track { event, path, props } → saves one page view or action to Supabase for /admin.
// Signed in: saved with their email. Not signed in: an anonymous visitor id (cookie ms_vid).
// Answers { uid } for signed-in people: a one-way code (not the email) Google Analytics uses to join their visits.
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, readSession, sign } from "@/lib/auth/session";
import { logEvent } from "@/lib/db/events";

export const runtime = "nodejs";
const VID = "ms_vid";
const hits = new Map<string, number[]>();
const tooMany = (k: string) => { const now = Date.now(), l = (hits.get(k) || []).filter((t) => now - t < 60e3); l.push(now); hits.set(k, l); if (hits.size > 5000) hits.clear(); return l.length > 60; };

export async function POST(req: NextRequest) {
  const b = (await req.json().catch(() => null)) as { event?: string; path?: string; props?: Record<string, unknown> } | null;
  const event = String(b?.event || "");
  if (!/^[a-z][a-z0-9_]{1,39}$/.test(event)) return new NextResponse(null, { status: 204 });
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (tooMany(ip)) return new NextResponse(null, { status: 204 });
  const user = await readSession(req.cookies.get(COOKIE)?.value);
  let vid = req.cookies.get(VID)?.value || "";
  const fresh = !/^[a-z0-9]{12,24}$/.test(vid);
  if (fresh) vid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  // only small, plain values: never long text
  const props = Object.fromEntries(Object.entries(b?.props || {}).filter(([k, v]) => /^[a-z_]{1,30}$/.test(k) && !/prompt|text|email|phone|name|ask|message/.test(k) && ["string", "number", "boolean"].includes(typeof v)).slice(0, 10).map(([k, v]) => [k, typeof v === "string" ? v.slice(0, 80) : v]));
  const ua = req.headers.get("user-agent") || "";
  if (!/bot|crawler|spider|headless|preview/i.test(ua)) {
    await logEvent({ email: user?.email?.toLowerCase() || (user?.phone ? "phone:" + user.phone : null), vid, event, path: String(b?.path || "").slice(0, 200) || null, props: Object.keys(props).length ? props : null, device: /mobile|android|iphone|ipad/i.test(ua) ? "mobile" : "desktop", country: req.headers.get("x-vercel-ip-country") || null });
  }
  const res = NextResponse.json(user ? { uid: (await sign("ga:" + (user.email || user.phone || ""))).slice(0, 22) } : {});
  if (fresh) res.cookies.set(VID, vid, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 400 });
  return res;
}
