"use client";
// Shows one rendered ad (an HTML string at full 1080px size) scaled down to fit `width`.
import { memo } from "react";

type Props = { html: string; w: number; h: number; width: number; className?: string };

function AdFrameInner({ html, w, h, width, className }: Props) {
  const s = width / w;
  return (
    <div className={className} style={{ width, height: Math.round(h * s), overflow: "hidden", position: "relative", borderRadius: 10 }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", pointerEvents: "none" }} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
export default memo(AdFrameInner);
