// Browser-only image helpers for /make and /templates.

// Other sites' images go through our own /api/img, so the browser is allowed to export them
export const proxied = (src: string) => (!src ? "" : /^(blob:|data:|\/)/.test(src) ? src : "/api/img?url=" + encodeURIComponent(src));

export function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

// Shrink to fit `max` px on the longest side (JPEG). Keeps uploads and AI inputs small and fast.
export async function shrink(src: string, max = 1400, q = 0.9): Promise<string> {
  const i = await loadImg(src);
  const s = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s);
  const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", q);
}

export const fileToData = (f: File) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(f); });

export function saveAs(dataUrl: string, name: string) {
  const a = document.createElement("a"); a.href = dataUrl; a.download = name.replace(/[^a-z0-9._-]+/gi, "-"); document.body.appendChild(a); a.click(); a.remove();
}
