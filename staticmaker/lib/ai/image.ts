// The ONE place that decides how a static's background ("scene") is made.
// Components never call an image model directly (see PROJECT.md).
//
//   Option A (default, free): "template" scenes are drawn in code from the brand's colours.
//   Option B (paid, later):   "ai" scenes come from an image model via /api/scene.
//
// To switch to B: set NEXT_PUBLIC_SCENE_ENGINE=ai and GEMINI_API_KEY (with billing on) in Vercel.
// Text, prices, logos and the product are ALWAYS drawn in code on top, whichever engine paints the scene.

export type SceneEngine = "template" | "ai";
export type SceneSpec = { brandName: string; colors: string[]; productName: string; mood: string; vibe: "safe" | "spicy" | "wild"; width: number; height: number };
export type Scene = { kind: "template" } | { kind: "image"; src: string };

export const sceneEngine = (): SceneEngine => (process.env.NEXT_PUBLIC_SCENE_ENGINE === "ai" ? "ai" : "template");

export async function makeScene(spec: SceneSpec): Promise<Scene> {
  if (sceneEngine() === "template") return { kind: "template" };
  try {
    const r = await fetch("/api/scene", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(spec) });
    if (!r.ok) return { kind: "template" }; // never block the user: fall back to A
    const j = await r.json();
    return j.src ? { kind: "image", src: j.src } : { kind: "template" };
  } catch {
    return { kind: "template" };
  }
}
