// GET /api/auth/me → who is signed in (for the account chip in /make)
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, authOff, readSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await readSession(req.cookies.get(COOKIE)?.value);
  return NextResponse.json({ user: user ? { email: user.email, phone: user.phone || "", name: user.name, picture: user.picture } : null, off: authOff() });
}
