// GET /api/auth/google?next=/make → sends the person to Google's "Choose an account" screen.
import { NextResponse, type NextRequest } from "next/server";
import { STATE_COOKIE, authReady, randomState, safeNext, siteOrigin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  if (!authReady()) return NextResponse.redirect(new URL(`/signin?error=setup&next=${encodeURIComponent(next)}`, req.url));
  // Opened on a preview/deployment link (e.g. staticmaker-abc123.vercel.app)? Hop to the main address first,
  // so the sign-in cookie and Google's return address are on the same site.
  const origin = siteOrigin(req);
  if (origin !== req.nextUrl.origin) return NextResponse.redirect(`${origin}${req.nextUrl.pathname}${req.nextUrl.search}`);
  const state = randomState();
  const q = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${origin}/api/auth/callback/google`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  // Typed their Gmail on /signin? Open Google with that account already picked
  const hint = (req.nextUrl.searchParams.get("hint") || "").trim().toLowerCase();
  if (hint.length < 200 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(hint)) q.set("login_hint", hint);
  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${q}`);
  // Remember the state (to block forged replies) and where to go afterwards, for 10 minutes
  res.cookies.set(STATE_COOKIE, `${state}|${next}`, { httpOnly: true, secure: req.nextUrl.protocol === "https:", sameSite: "lax", path: "/", maxAge: 600 });
  return res;
}
