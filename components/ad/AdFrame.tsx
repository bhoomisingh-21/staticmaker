"use client";
// Shows one rendered ad (an HTML string at full 1080px size) scaled down to fit `width`.
// CSS zoom, not transform: Chrome sometimes left big scaled ads unpainted until they were scrolled.
// fit: shrinks any words that would be cut off or run into other words; grid: where the product is in a
// remixed picture, so the words and logo are moved off it (the same fixes the download gets).
import { memo, useEffect, useRef } from "react";
import { fitText } from "@/lib/client/fitText";
import { clearOfProduct } from "@/lib/client/clearSpace";
import { fixContrast } from "@/lib/client/contrast";
import type { ObjGrid } from "@/lib/client/segment";

type Props = { html: string; w: number; h: number; width: number; className?: string; fit?: boolean; grid?: ObjGrid | null };

function AdFrameInner({ html, w, h, width, className, fit, grid }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!fit) return;
    let live = true;
    fitText(ref.current).then(() => { if (live && grid) clearOfProduct(ref.current, grid, w, h); }).then(() => (live ? fixContrast(ref.current) : 0));
    return () => { live = false; };
  }, [html, fit, grid, w, h]);
  const s = width / w;
  return (
    <div className={className} style={{ width, height: Math.round(h * s), overflow: "hidden", position: "relative", borderRadius: 10 }}>
      <div ref={ref} style={{ width: w, height: h, zoom: s, pointerEvents: "none" }} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
export default memo(AdFrameInner);
