// Server-only: writes site activity to Supabase (events table) and reads it back for /admin.
// Same settings as lib/db/users.ts. Everything here fails quietly: tracking must never break the site.
const DB_URL = () => (process.env.BURROW_DB_URL || process.env.SUPABASE_URL || "").replace(/\/$/, "");
const DB_KEY = () => process.env.BURROW_DB_KEY || process.env.SUPABASE_SERVICE_KEY || "";
export const dbOn = () => !!DB_URL() && !!DB_KEY();
const headers = () => ({ apikey: DB_KEY(), Authorization: "Bearer " + DB_KEY(), "Content-Type": "application/json" });

export type Ev = { at: string; email: string | null; vid: string | null; event: string; path: string | null; props: Record<string, unknown> | null; device: string | null; country: string | null };

export async function logEvent(e: Omit<Ev, "at">) {
  if (!dbOn()) return;
  try {
    await fetch(`${DB_URL()}/rest/v1/events`, { method: "POST", headers: { ...headers(), Prefer: "return=minimal" }, body: JSON.stringify(e), signal: AbortSignal.timeout(2500) });
  } catch { /* skip this one */ }
}

// GET from the REST API, e.g. q("users?select=*&order=last_seen.desc&limit=100")
export async function q<T>(path: string): Promise<T[]> {
  if (!dbOn()) return [];
  try {
    const r = await fetch(`${DB_URL()}/rest/v1/${path}`, { headers: headers(), cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!r.ok) return [];
    return (await r.json()) as T[];
  } catch { return []; }
}
// How many rows match, without fetching them
export async function count(table: string, filter = ""): Promise<number> {
  if (!dbOn()) return 0;
  try {
    const r = await fetch(`${DB_URL()}/rest/v1/${table}?select=id${filter ? "&" + filter : ""}`, { method: "HEAD", headers: { ...headers(), Prefer: "count=exact" }, cache: "no-store", signal: AbortSignal.timeout(6000) });
    return Number((r.headers.get("content-range") || "").split("/")[1]) || 0;
  } catch { return 0; }
}
