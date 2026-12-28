"use client";
// Burrow homepage: static markup (markup.ts) plus a little behaviour (initHome.ts)
import { useEffect, useRef } from "react";
import { markup } from "./markup";
import { initHome } from "./initHome";

type U = { name: string; picture: string } | null;
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export default function Home({ user }: { user: U }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    // signed in: the header shows who they are and takes them straight into Burrow
    const cta = ref.current.querySelector("#nav-cta");
    if (cta && user) {
      cta.innerHTML = `<a class="btn sm" href="/make" title="Signed in as ${esc(user.name)}">Open Burrow →</a>`;
    }
    return initHome(ref.current);
  }, [user]);
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: markup }} />;
}
