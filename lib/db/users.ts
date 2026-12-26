// Server-only: saves every sign-in to Supabase (users + logins tables, see supabase/schema.sql).
// Plain HTTPS, no extra package. Off until SUPABASE_URL and SUPABASE_SERVICE_KEY are set in Vercel.
// Never blocks sign-in: if the database is slow or down, the person still gets in and this one record is skipped.

// BURROW_DB_URL / BURROW_DB_KEY first (so they never clash with settings a Supabase integration already added),
// then the usual SUPABASE_URL / SUPABASE_SERVICE_KEY
const DB_URL = () => process.env.BURROW_DB_URL || process.env.SUPABASE_URL || "";
const DB_KEY = () => process.env.BURROW_DB_KEY || process.env.SUPABASE_SERVICE_KEY || "";
export const dbOn = () => !!DB_URL() && !!DB_KEY();

export async function recordLogin(req: Request, u: { email: string; name?: string; picture?: string; method: "google" | "email" }): Promise<{ first: boolean } | null> {
  if (!dbOn() || !u.email) return null;
  const ua = req.headers.get("user-agent") || "";
  const device = /mobile|android|iphone|ipad/i.test(ua) ? "mobile" : "desktop";
  const country = req.headers.get("x-vercel-ip-country") || null;
  const key = DB_KEY();
  try {
    const r = await fetch(`${DB_URL().replace(/\/$/, "")}/rest/v1/rpc/record_login`, {
      method: "POST",
      headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_email: u.email, p_name: u.name || "", p_picture: u.picture || "", p_method: u.method, p_device: device, p_country: country }),
      signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) { console.error("record_login", r.status, (await r.text().catch(() => "")).slice(0, 200)); return null; }
    return { first: (await r.json().catch(() => false)) === true };
  } catch (e) { console.error("record_login", (e as Error).message); return null; }
}

// Tells the page (once) whether this was a sign-up or a sign-in, for Google Analytics. Not personal data.
export const EVT_COOKIE = "ms_evt";
