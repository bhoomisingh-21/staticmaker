"use client";
// burrow homepage: static markup (markup.ts) plus a little behaviour (initHome.ts)
import { useEffect, useRef } from "react";
import { markup } from "./markup";
import { initHome } from "./initHome";

type U = { name: string; picture: string } | null;
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export default function Home({ user }: { user: U }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    // signed in: the header shows who they are and takes them straight into burrow
    const cta = ref.current.querySelector("#nav-cta");
    if (cta && user) {
      const first = esc(user.name.split(/[\s@]/)[0] || "you");
      const face = user.picture ? `<img src="${esc(user.picture)}" alt="" width="28" height="28" referrerpolicy="no-referrer">` : `<i>${esc(first[0]?.toUpperCase() || "B")}</i>`;
      cta.innerHTML = `<a class="nav-user" href="/make" title="Signed in as ${esc(user.name)}">${face}<span>Hi ${first}</span><b>Open burrow →</b></a>`;
    }
    return initHome(ref.current);
  }, [user]);
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: markup }} />;
}
