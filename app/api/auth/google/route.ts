// GET /api/auth/google?next=/make → sends the person to Google's "Choose an account" screen.
import { NextResponse, type NextRequest } from "next/server";
import { STATE_COOKIE, authReady, randomState, safeNext, siteOrigin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  if (!authReady()) return NextResponse.redirect(new URL(`/signin?error=setup&next=${encodeURIComponent(next)}`, req.url));
  const state = randomState();
  const q = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${siteOrigin(req)}/api/auth/callback/google`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${q}`);
  // Remember the state (to block forged replies) and where to go afterwards, for 10 minutes
  res.cookies.set(STATE_COOKIE, `${state}|${next}`, { httpOnly: true, secure: req.nextUrl.protocol === "https:", sameSite: "lax", path: "/", maxAge: 600 });
  return res;
}
