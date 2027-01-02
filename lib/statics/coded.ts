// Every library static (/templates) as a Make template drawn in code: picking one in the gallery opens
// /make?t=lib-<id>, and the ad is built from that exact layout, free, with no image model.
import library from "./library.json";
import { SPECS } from "./specs";
import { specTemplate } from "./engine";
import type { Template } from "../templates/types";

type Item = { id: string; name: string; stage: string; why: string; fam: string[]; cat: string; tags?: string[] };
const META = new Map((library.items as Item[]).map((x) => [x.id, x]));

export const codedTemplates: Template[] = SPECS.filter((s) => META.has(s.id)).map((s) => {
  const m = META.get(s.id)!;
  return { ...specTemplate(s, m), size: s.size, fit: s.fit, fam: m.fam, cat: m.cat, tags: m.tags || [], libStage: m.stage, thumb: `/statics/thumb/${s.id}.webp` };
});
export const codedIds = new Set(codedTemplates.map((t) => t.id.slice(4)));
export const isCoded = (libId: string) => codedIds.has(libId);
