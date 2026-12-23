// GET /api/auth/signout → clears the session and goes back to the homepage
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/", req.url));
  res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
