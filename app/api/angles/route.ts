// POST /api/angles { product, about, kind, price, was, layouts:[{id,name,why,fam}] } → 8 ad ideas for THIS product, the
// way brands advertise this kind of product (before/after, the problem first, a quirky Hinglish line, 2-in-1, a gift,
// features, proof, an offer), each with its headline, one line on what it does for the seller, and the layout from the
// list it fits best. One short, free text call (Groq first); Make shows each idea made with their product.
import { NextResponse } from "next/server";
import { copyJsonStrict, hasCopywriter } from "@/lib/ai/text";
import { guard } from "@/lib/maker/serverInputs";

export const runtime = "nodejs";
export const maxDuration = 30;

type L = { id: string; name: string; why?: string; fam?: string[] };
export type Angle = { title: string; headline: string; why: string; tpl: string };

export async function POST(req: Request) {
  const no = guard(req); if (no) return NextResponse.json({ error: no }, { status: 403 });
  if (!hasCopywriter()) return NextResponse.json({ ideas: [] });
  const b = await req.json().catch(() => ({}));
  const product = String(b.product || "").slice(0, 140), about = String(b.about || "").slice(0, 500);
  const layouts = (Array.isArray(b.layouts) ? b.layouts : []).slice(0, 40).map((l: L) => ({ id: String(l.id).slice(0, 40), name: String(l.name).slice(0, 60), why: String(l.why || "").slice(0, 90), fam: (l.fam || []).slice(0, 4) })) as L[];
  if (!product || layouts.length < 4) return NextResponse.json({ ideas: [] });
  const price = Number(b.price) || 0, was = Number(b.was) || 0;
  const list = layouts.map((l) => `${l.id}: ${l.name} (${l.fam?.join(", ")}) ${l.why}`).join("\n");
  try {
    const r = await copyJsonStrict<{ ideas?: Partial<Angle>[] }>(`An Indian D2C product: "${product}"${price ? `, ₹${price}${was > price ? ` (MRP ₹${was})` : ""}` : ""}.${about ? ` About it: ${about}` : ""}
Give 8 DIFFERENT static ad ideas for it, the kind that work on Instagram and that brands selling this kind of product run: e.g. a before/after of the change it makes, the problem first, a quirky or Hinglish hook, "this can be yours", 2-in-1 or features, a gift angle, us vs them, proof, an offer. Every idea must be about THIS product and what it really does (only facts given above, no invented numbers or claims).
For each idea:
- title: 2-4 words naming the idea (e.g. "Dark room → galaxy")
- headline: the ad's main line, at most 8 words, punchy, can mix Hindi words in Roman script (e.g. "Can't sleep in andhera?")
- why: at most 9 words, what this ad does for the seller (e.g. "Shows the change your product makes")
- tpl: the id of the layout below that fits this idea best; use each layout at most once
Layouts:
${list}
Reply JSON: {"ideas":[{"title":"","headline":"","why":"","tpl":""}]}`, { type: "OBJECT" }, 0.8, 1200);
    const ids = new Set(layouts.map((l) => l.id)), used = new Set<string>(), spare = layouts.map((l) => l.id);
    const ideas: Angle[] = [];
    for (const x of r.ideas || []) {
      const title = String(x.title || "").trim().slice(0, 40), headline = String(x.headline || "").trim().slice(0, 70), why = String(x.why || "").trim().slice(0, 70);
      if (!title || !headline) continue;
      let tpl = String(x.tpl || "");
      if (!ids.has(tpl) || used.has(tpl)) tpl = spare.find((id) => !used.has(id)) || "";
      if (!tpl) break;
      used.add(tpl); ideas.push({ title, headline, why, tpl });
      if (ideas.length === 8) break;
    }
    return NextResponse.json({ ideas });
  } catch { return NextResponse.json({ ideas: [] }); }
}
