// Sign-in sessions: a small signed cookie (no database, no extra packages).
// The cookie holds the profile (Google profile: email, name, picture) plus an expiry, signed with
// HMAC-SHA256 using AUTH_SECRET, so nobody can make or change one by hand.
// Works in the proxy, in route handlers and in server components (Web Crypto everywhere).

export type User = { email: string; phone?: string; name: string; picture: string; exp: number };

export const COOKIE = "ms_session";
export const STATE_COOKIE = "ms_oauth";
export const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

// Google sign-in is set up when these three are in the environment (Vercel → Settings → Environment Variables)
const AUTH_KEYS = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "AUTH_SECRET"] as const;
// Names (never values) of the sign-in settings this deployment can't see
export const authMissing = (): string[] => AUTH_KEYS.filter((k) => !(process.env[k] || "").trim());
export const authReady = () => authMissing().length === 0;
// Local testing only: AUTH_OFF=1 in .env.local lets you into /make without signing in. Never set it on Vercel.
export const authOff = () => process.env.AUTH_OFF === "1" && process.env.NODE_ENV !== "production";

const enc = new TextEncoder();
const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(process.env.AUTH_SECRET || ""), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data))));
}
// Same length and every character compared, so the check takes the same time either way
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function makeSession(u: Omit<User, "exp">): Promise<string> {
  const body = b64url(enc.encode(JSON.stringify({ ...u, exp: Math.floor(Date.now() / 1000) + MAX_AGE })));
  return `${body}.${await hmac(body)}`;
}
export async function readSession(token?: string | null): Promise<User | null> {
  if (!token || !process.env.AUTH_SECRET) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig || !same(sig, await hmac(body))) return null;
  try {
    const u = JSON.parse(new TextDecoder().decode(fromB64url(body))) as User;
    return u.exp > Date.now() / 1000 && (u.email || u.phone) ? u : null;
  } catch { return null; }
}

// A short signature for small markers (e.g. "this browser used its free tool run")
export const sign = (data: string) => hmac(data);

// Only same-site paths after sign-in ("/make?site=x"), never another website
export const safeNext = (n?: string | null) => (n && n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/\\") ? n.slice(0, 500) : "/make");

export const randomState = () => b64url(crypto.getRandomValues(new Uint8Array(24)));

// The ONE address used for Google sign-in, so it always matches the redirect URI registered in Google Cloud:
// AUTH_URL if set (use it for a custom domain), else Vercel's production address, else wherever the request came in.
export const siteOrigin = (req: { nextUrl: { origin: string } }) => {
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return (process.env.AUTH_URL || (prod ? `https://${prod}` : "") || req.nextUrl.origin).replace(/\/$/, "");
};
