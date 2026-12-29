"use client";
// One of the three tool pages: static markup plus a little behaviour (initSuite.ts)
import { useEffect, useRef } from "react";
import { spyMarkup } from "./spy";
import { makeMarkup } from "./make";
import { analyzeMarkup } from "./analyze";
import { initSuite } from "./initSuite";
import type { Tool } from "./shell";

const MARKUP: Record<Tool, string> = { spy: spyMarkup, make: makeMarkup, analyze: analyzeMarkup };
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export default function Suite({ tool, user }: { tool: Tool; user: { name: string } | null }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const cta = ref.current.querySelector("#nav-cta");
    if (cta && user) cta.innerHTML = `<a class="btn sm" href="/make" title="Signed in as ${esc(user.name)}">Open Burrow →</a>`;
    return initSuite(ref.current);
  }, [tool, user]);
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: MARKUP[tool] }} />;
}
