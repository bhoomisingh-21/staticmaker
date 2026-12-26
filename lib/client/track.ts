// Google Analytics 4 events from the browser. Does nothing until NEXT_PUBLIC_GA_ID is set.
// Never send emails, phone numbers, names or prompts here: only what happened and which option was used.
type Params = Record<string, string | number | boolean | undefined>;
export function track(event: string, params: Params = {}) {
  try { const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag; if (g) g("event", event, params); } catch { /* never break the app */ }
}
