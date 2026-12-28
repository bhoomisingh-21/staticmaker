"use client";
// Google Analytics 4 on every page (page views are counted automatically, page changes included), plus a page
// view in Burrow's own database for /admin. Signed-in people get a one-way id in GA (never their email), so
// their visits across devices join up. Also sends "sign_up" or "login" once, right after someone signs in.
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/client/track";

const GA = process.env.NEXT_PUBLIC_GA_ID;
type G = (...a: unknown[]) => void;

export default function Analytics() {
  const path = usePathname();
  useEffect(() => {
    // our page view (GA counts its own); the answer says who it is, for GA's user id
    fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event: "page_view", path }), keepalive: true })
      .then((r) => (r.ok && r.status !== 204 ? r.json() : null))
      .then((j: { uid?: string } | null) => { const g = (window as unknown as { gtag?: G }).gtag; if (j?.uid && g && GA) g("set", { user_id: j.uid }); })
      .catch(() => {});
  }, [path]);
  useEffect(() => {
    const m = document.cookie.match(/(?:^|; )ms_evt=([^;]+)/);
    if (!m) return;
    document.cookie = "ms_evt=; Max-Age=0; path=/";
    const [ev, method] = decodeURIComponent(m[1]).split("|");
    if (ev === "sign_up" || ev === "login") setTimeout(() => track(ev, { method }), 1200);
  }, []);
  if (!GA) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA}',{anonymize_ip:true});`}</Script>
    </>
  );
}
