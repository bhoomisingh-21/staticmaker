// POST /api/auth/email/verify {code} → checks the code against the signed cookie and signs the person in.
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, MAX_AGE, makeSession, safeNext } from "@/lib/auth/session";
import { EVT_COOKIE, recordLogin } from "@/lib/db/users";
import { OTP_COOKIE, OTP_TRIES, codeHash, packOtp, readOtp } from "@/lib/auth/otp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  const code = String(b.code || "").replace(/\D/g, "");
  const o = await readOtp(req.cookies.get(OTP_COOKIE)?.value);
  if (!o || o.exp < Date.now() / 1000) return NextResponse.json({ error: "That code has expired. Ask for a new one." }, { status: 400 });
  if (o.tries >= OTP_TRIES) return NextResponse.json({ error: "Too many wrong tries. Ask for a new code." }, { status: 400 });
  if (code.length !== 6 || (await codeHash(o.email, code, o.exp)) !== o.hash) {
    const left = OTP_TRIES - o.tries - 1;
    const res = NextResponse.json({ error: left > 0 ? `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong tries. Ask for a new code." }, { status: 400 });
    res.cookies.set(OTP_COOKIE, await packOtp({ ...o, tries: o.tries + 1 }), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: Math.max(1, Math.round(o.exp - Date.now() / 1000)) });
    return res;
  }
  const saved_ = await recordLogin(req, { email: o.email, name: o.name, method: "email" }); // the users database (if set up)
  const res = NextResponse.json({ ok: true, next: safeNext(b.next) });
  res.cookies.set(EVT_COOKIE, `${saved_?.first ? "sign_up" : "login"}|email`, { path: "/", maxAge: 300, sameSite: "lax" });
  res.cookies.set(COOKIE, await makeSession({ email: o.email, name: o.name || o.email.split("@")[0], picture: "" }), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE });
  res.cookies.set(OTP_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
