"use client";
// One of the three tool pages: the film markup plus a little behaviour (initSuite.ts)
import { useEffect, useRef } from "react";
import { filmMarkup } from "./film";
import { initSuite } from "./initSuite";
import type { Tool } from "./shell";

const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export default function Suite({ tool, user }: { tool: Tool; user: { name: string } | null }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const cta = ref.current.querySelector("#nav-cta");
    if (cta && user) cta.innerHTML = `<a class="btn sm" href="/make" title="Signed in as ${esc(user.name)}">Open Burrow →</a>`;
    return initSuite(ref.current);
  }, [tool, user]);
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: filmMarkup(tool) }} />;
}
