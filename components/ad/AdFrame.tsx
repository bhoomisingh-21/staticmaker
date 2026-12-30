"use client";
// Shows one rendered ad (an HTML string at full 1080px size) scaled down to fit `width`.
// CSS zoom, not transform: Chrome sometimes left big scaled ads unpainted until they were scrolled.
import { memo } from "react";

type Props = { html: string; w: number; h: number; width: number; className?: string };

function AdFrameInner({ html, w, h, width, className }: Props) {
  const s = width / w;
  return (
    <div className={className} style={{ width, height: Math.round(h * s), overflow: "hidden", position: "relative", borderRadius: 10 }}>
      <div style={{ width: w, height: h, zoom: s, pointerEvents: "none" }} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
export default memo(AdFrameInner);
