// Burrow login helper: swaps the one-time code from "Continue with Facebook" for an access token.
// META_APP_ID and META_APP_SECRET live only in Vercel's environment settings. Nothing is stored or logged.
const EXT_ID = "cmgkcdcgdgcmjdbcpeihheggbneiblfc";
const ORIGIN = `chrome-extension://${EXT_ID}`;
const REDIRECT = `https://${EXT_ID}.chromiumapp.org/fb`;
const VERSION = "v27.0";

export const dynamic = "force-dynamic";

function cors(origin: string | null): Record<string, string> {
  const h: Record<string, string> = { "Cache-Control": "no-store" };
  if (origin === ORIGIN) Object.assign(h, { "Access-Control-Allow-Origin": ORIGIN, Vary: "Origin", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" });
  return h;
}
const out = (body: unknown, status: number, origin: string | null) => Response.json(body, { status, headers: cors(origin) });

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");
  return new Response(null, { status: origin === ORIGIN ? 204 : 403, headers: cors(origin) });
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && origin !== ORIGIN) return out({ error: "Not allowed." }, 403, origin);
  const appId = process.env.META_APP_ID, secret = process.env.META_APP_SECRET;
  if (!appId || !secret) return out({ error: "The login helper isn't set up yet." }, 500, origin);
  let code = "";
  try { const b = await req.json(); code = typeof b?.code === "string" ? b.code.trim() : ""; } catch {}
  if (!code || code.length > 2000 || /\s/.test(code)) return out({ error: "Missing login code." }, 400, origin);
  const base = process.env.GRAPH_BASE || "https://graph.facebook.com"; // GRAPH_BASE: local tests only
  const url = `${base}/${VERSION}/oauth/access_token?` + new URLSearchParams({ client_id: appId, client_secret: secret, redirect_uri: REDIRECT, code });
  try {
    const r = await fetch(url, { cache: "no-store" });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) return out({ error: String(j?.error?.message || "Facebook didn't accept the login. Please try again.").replace(/client_secret=[^&\s]+/g, "") }, 400, origin);
    // A user token from the code lasts about 2 hours: swap it for the 60-day one (a system-user token stays as it is)
    let token = j.access_token;
    try {
      const r2 = await fetch(`${base}/${VERSION}/oauth/access_token?` + new URLSearchParams({ grant_type: "fb_exchange_token", client_id: appId, client_secret: secret, fb_exchange_token: token }), { cache: "no-store" });
      const j2: any = await r2.json().catch(() => ({}));
      if (r2.ok && j2.access_token) token = j2.access_token;
    } catch {}
    return out({ access_token: token }, 200, origin);
  } catch {
    return out({ error: "Couldn't reach Facebook. Please try again." }, 502, origin);
  }
}
