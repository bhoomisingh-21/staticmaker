"use client";
// Google Analytics 4 on every page (page views are counted automatically, page changes included).
// Also sends "sign_up" or "login" once, right after someone signs in.
import Script from "next/script";
import { useEffect } from "react";
import { track } from "@/lib/client/track";

const GA = process.env.NEXT_PUBLIC_GA_ID;

export default function Analytics() {
  useEffect(() => {
    if (!GA) return;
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
