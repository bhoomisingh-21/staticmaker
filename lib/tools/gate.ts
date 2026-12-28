// Free AI tools: one free run without signing in, then sign in (phone or Google) to keep going.
// Signed-in people get a fair hourly limit. Limits live in memory per server, which is enough to stop abuse.
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, readSession, sign } from "@/lib/auth/session";

const FREE = "bt_free";
const hits = new Map<string, number[]>();
function tooMany(key: string, max: number, windowMs: number) {
  const now = Date.now(), list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now); hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

export type Gate = { ok: true; anon: boolean } | { ok: false; res: NextResponse };

export async function gate(req: NextRequest, tool: string): Promise<Gate> {
  const user = await readSession(req.cookies.get(COOKIE)?.value);
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (user) {
    if (tooMany(`u:${user.email || user.phone}`, 30, 3600e3)) return { ok: false, res: NextResponse.json({ error: "You've made a lot in the last hour. Take a short break and try again." }, { status: 429 }) };
    return { ok: true, anon: false };
  }
  const used = req.cookies.get(FREE)?.value;
  if ((used && used === (await sign(FREE))) || tooMany(`ip:${ip}`, 3, 86400e3)) {
    return { ok: false, res: NextResponse.json({ error: "signin", next: `/tools/${tool}` }, { status: 401 }) };
  }
  return { ok: true, anon: true };
}

// After a successful free run, remember it in this browser
export async function markFreeRun(res: NextResponse) {
  res.cookies.set(FREE, await sign(FREE), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return res;
}

// "Write more" on a result someone already has: no new research, so it doesn't use up the free run.
// Anonymous people still get a daily cap per network so it can't be farmed.
export async function gateMore(req: NextRequest): Promise<Gate> {
  const user = await readSession(req.cookies.get(COOKIE)?.value);
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (user) {
    if (tooMany(`m:${user.email || user.phone}`, 60, 3600e3)) return { ok: false, res: NextResponse.json({ error: "You've made a lot in the last hour. Take a short break and try again." }, { status: 429 }) };
    return { ok: true, anon: false };
  }
  if (tooMany(`m:ip:${ip}`, 12, 86400e3)) return { ok: false, res: NextResponse.json({ error: "signin" }, { status: 401 }) };
  return { ok: true, anon: true };
}
