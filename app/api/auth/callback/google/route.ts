// GET /api/auth/callback/google → Google sends the person back here after they pick an account.
// We swap the one-time code for their profile, then set the signed session cookie.
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, MAX_AGE, STATE_COOKIE, authReady, makeSession, safeNext, siteOrigin } from "@/lib/auth/session";
import { EVT_COOKIE, recordLogin } from "@/lib/db/users";

export const dynamic = "force-dynamic";

const back = (req: NextRequest, error: string, next = "/make") => {
  const res = NextResponse.redirect(new URL(`/signin?error=${error}&next=${encodeURIComponent(next)}`, req.url));
  res.cookies.set(STATE_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
};

export async function GET(req: NextRequest) {
  if (!authReady()) return back(req, "setup");
  const p = req.nextUrl.searchParams;
  const [saved, savedNext] = (req.cookies.get(STATE_COOKIE)?.value || "").split("|");
  const next = safeNext(savedNext);
  if (p.get("error")) return back(req, "denied", next); // they pressed Cancel on Google's screen
  if (!saved || saved !== p.get("state") || !p.get("code")) return back(req, "expired", next);

  // Code → tokens (server to Google over HTTPS, so the ID token can be trusted as-is)
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: p.get("code")!, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: `${siteOrigin(req)}/api/auth/callback/google`, grant_type: "authorization_code",
    }),
  }).catch(() => null);
  const j = r ? ((await r.json().catch(() => null)) as { id_token?: string } | null) : null;
  if (!r?.ok || !j?.id_token) return back(req, "google", next);

  let claims: { email?: string; email_verified?: boolean; name?: string; picture?: string; aud?: string; iss?: string } = {};
  try { claims = JSON.parse(Buffer.from(j.id_token.split(".")[1], "base64url").toString("utf8")); } catch { return back(req, "google", next); }
  const okIssuer = claims.iss === "https://accounts.google.com" || claims.iss === "accounts.google.com";
  if (!okIssuer || claims.aud !== process.env.GOOGLE_CLIENT_ID || !claims.email || claims.email_verified === false) return back(req, "google", next);

  const saved_ = await recordLogin(req, { email: claims.email, name: claims.name, picture: claims.picture, method: "google" }); // the users database (if set up)
  const res = NextResponse.redirect(new URL(next, req.url));
  res.cookies.set(EVT_COOKIE, `${saved_?.first ? "sign_up" : "login"}|google`, { path: "/", maxAge: 300, sameSite: "lax" });
  res.cookies.set(COOKIE, await makeSession({ email: claims.email, name: claims.name || claims.email.split("@")[0], picture: claims.picture || "" }), {
    httpOnly: true, secure: req.nextUrl.protocol === "https:", sameSite: "lax", path: "/", maxAge: MAX_AGE,
  });
  res.cookies.set(STATE_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
