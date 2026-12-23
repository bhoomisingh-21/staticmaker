"use client";
// burrow homepage: static markup (markup.ts) plus a little behaviour (initHome.ts)
import { useEffect, useRef } from "react";
import { markup } from "./markup";
import { initHome } from "./initHome";

export default function Home() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? initHome(ref.current) : undefined), []);
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: markup }} />;
}
