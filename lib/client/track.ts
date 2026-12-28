// Records what people do: to Google Analytics 4 (when NEXT_PUBLIC_GA_ID is set) and to Burrow's own
// database for the /admin dashboard (when Supabase is set up). Both quietly do nothing otherwise.
// Never send emails, phone numbers, names or prompts here: only what happened and which option was used.
type Params = Record<string, string | number | boolean | undefined>;
export function track(event: string, params: Params = {}) {
  try { const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag; if (g) g("event", event, params); } catch { /* never break the app */ }
  try {
    const body = JSON.stringify({ event, path: location.pathname, props: params });
    if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch { /* never break the app */ }
}
