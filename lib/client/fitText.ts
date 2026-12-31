// Browser-only. After an ad is drawn: shrinks any block of words that is cut off by its box or runs into
// another block of words, a few percent at a time (down to 62%), so no word is ever hidden or overlapped.
const WORDS = '[style*="--l:txt"],[style*="--l:list"],[style*="--l:chat"]';

function textRect(e: HTMLElement): DOMRect | null {
  const r = document.createRange(); r.selectNodeContents(e);
  const b = r.getBoundingClientRect();
  return b.width && b.height ? b : null;
}
const hits = (a: DOMRect, b: DOMRect, pad: number) => a.left < b.right - pad && b.left < a.right - pad && a.top < b.bottom - pad && b.top < a.bottom - pad;

export async function fitText(root: HTMLElement | null): Promise<number> {
  if (!root) return 0;
  try { await document.fonts?.ready; } catch { /* fonts API missing: measure as is */ }
  const nodes = [...root.querySelectorAll<HTMLElement>(WORDS)];
  const scale = new Map<HTMLElement, number>(nodes.map((n) => [n, 1]));
  const shrink = (e: HTMLElement, k: number) => {
    e.querySelectorAll<HTMLElement>("*").forEach((x) => {
      const fs = parseFloat(x.style.fontSize);
      if (fs) x.style.fontSize = (fs * k).toFixed(2) + "px";
    });
    scale.set(e, (scale.get(e) || 1) * k);
  };
  let changes = 0;
  for (let pass = 0; pass < 14; pass++) {
    let changed = false;
    const rects = nodes.map(textRect);
    nodes.forEach((e, i) => {
      if ((scale.get(e) || 1) < 0.62) return;
      const r = rects[i]; if (!r) return;
      const clipped = getComputedStyle(e).overflow === "hidden" && e.scrollHeight > e.clientHeight + 2;
      // runs into a block that starts lower down (this block overflows downwards into it)
      const pad = Math.max(1, r.height * 0.01);
      const into = nodes.some((o, j) => j !== i && rects[j] && hits(r, rects[j]!, pad) && e.getBoundingClientRect().top <= o.getBoundingClientRect().top);
      if (clipped || into) { shrink(e, 0.94); changed = true; changes++; }
    });
    if (!changed) break;
  }
  return changes;
}
