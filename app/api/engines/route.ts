// GET /api/engines → which image engines are available, their labels, and whether the server can write copy
import { NextResponse } from "next/server";
import { defaultEngine, engines, ENGINE_LABEL, FREE_ENGINES } from "@/lib/ai/imageEngines";

export const dynamic = "force-dynamic";
export async function GET() {
  const list = [...engines(), ...FREE_ENGINES];
  return NextResponse.json({
    engines: list,
    labels: Object.fromEntries(list.map((e) => [e, ENGINE_LABEL[e] || e])),
    default: defaultEngine(),
    concepts: !!process.env.GEMINI_API_KEY, // used by /studio
    copy: !!process.env.GEMINI_API_KEY,
  });
}
