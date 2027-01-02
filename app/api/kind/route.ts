// GET /api/kind?q=<product>&about= → { kind } : which of the library's product kinds a product is, asked of the AI
// only when the words alone don't tell (Make checks its own word list first). One short, cheap text call.
import { NextResponse } from "next/server";
import { copyJsonStrict, hasCopywriter } from "@/lib/ai/text";
import { guard } from "@/lib/maker/serverInputs";
import { PRODUCT_KINDS } from "@/lib/maker/ideas";

export const runtime = "nodejs";
export const maxDuration = 15;

export async function GET(req: Request) {
  const no = guard(req); if (no) return NextResponse.json({ error: no }, { status: 403 });
  const u = new URL(req.url).searchParams;
  const name = (u.get("q") || "").slice(0, 140), about = (u.get("about") || "").slice(0, 300);
  if (!name || !hasCopywriter()) return NextResponse.json({ kind: null });
  try {
    const r = await copyJsonStrict<{ kind?: string }>(`A product sold online in India: "${name}".${about ? ` About it: ${about}` : ""}
Which ONE kind is it? ${PRODUCT_KINDS.join(", ")}, or "other" if none fits. kids = anything for babies or children, toys and plush included.
Reply JSON: {"kind":""}`, { type: "OBJECT" }, 0, 40);
    const kind = (PRODUCT_KINDS as readonly string[]).includes(String(r.kind)) ? r.kind : null;
    return NextResponse.json({ kind }, { headers: { "Cache-Control": "public, s-maxage=604800" } });
  } catch { return NextResponse.json({ kind: null }); }
}
