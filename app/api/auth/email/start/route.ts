// POST /api/auth/email/start {email, name?} → emails a 6-digit sign-in code and sets the signed code cookie.
import { NextResponse, type NextRequest } from "next/server";
import { mailReady, sendMail } from "@/lib/auth/mailer";
import { OTP_COOKIE, OTP_TTL, codeHash, newCode, packOtp } from "@/lib/auth/otp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const hits = new Map<string, number[]>();
const tooMany = (k: string, max: number, ms: number) => { const now = Date.now(), l = (hits.get(k) || []).filter((t) => now - t < ms); l.push(now); hits.set(k, l); if (hits.size > 5000) hits.clear(); return l.length > max; };

export async function POST(req: NextRequest) {
  if (!process.env.AUTH_SECRET || !mailReady()) return NextResponse.json({ error: "Email codes aren't switched on yet. Use Google for now." }, { status: 501 });
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase().slice(0, 120);
  const name = String(b.name || "").trim().slice(0, 60);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (tooMany(`e1:${email}`, 1, 30e3)) return NextResponse.json({ error: "We just sent a code. Wait 30 seconds before asking for another." }, { status: 429 });
  if (tooMany(`e:${email}`, 5, 3600e3) || tooMany(`ip:${ip}`, 12, 3600e3)) return NextResponse.json({ error: "Too many codes asked for. Try again in an hour, or use Google." }, { status: 429 });
  const code = newCode(), exp = Math.floor(Date.now() / 1000) + OTP_TTL;
  try {
    await sendMail(email, `${code} is your burrow code`,
      `Your burrow sign-in code is ${code}\n\nIt works for 10 minutes. If you didn't ask for it, you can ignore this email.\n\n— burrow`,
      `<div style="font-family:Arial,sans-serif;max-width:460px;margin:auto;padding:24px;color:#17110D"><p style="font-size:16px">Your burrow sign-in code is</p><p style="font-size:36px;font-weight:800;letter-spacing:8px;margin:8px 0 16px">${code}</p><p style="font-size:14px;color:#555">It works for 10 minutes. If you didn't ask for it, you can ignore this email.</p><p style="font-size:14px;color:#555">🐰 burrow</p></div>`);
  } catch (e) { return NextResponse.json({ error: (e as Error).message || "Couldn't send the email. Try again." }, { status: 502 }); }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(OTP_COOKIE, await packOtp({ email, name, exp, tries: 0, hash: await codeHash(email, code, exp) }), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: OTP_TTL });
  return res;
}
