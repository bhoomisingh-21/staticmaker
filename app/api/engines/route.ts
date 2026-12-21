// GET /api/engines → which image engines have a key on the server, and the default one
import { NextResponse } from "next/server";
import { defaultEngine, engines, FREE_ENGINES } from "@/lib/ai/imageEngines";

export const dynamic = "force-dynamic";
export async function GET() {
  return NextResponse.json({ engines: [...engines(), ...FREE_ENGINES], default: defaultEngine(), concepts: !!process.env.GEMINI_API_KEY });
}
