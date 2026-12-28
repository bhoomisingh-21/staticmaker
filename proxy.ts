// Runs before the pages and APIs listed in `matcher`: no sign-in, no entry.
// Pages send the person to /signin (and back afterwards); the paid APIs answer 401.
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, authOff, readSession } from "@/lib/auth/session";

export async function proxy(req: NextRequest) {
  if (authOff()) return NextResponse.next();
  const user = await readSession(req.cookies.get(COOKIE)?.value);
  if (user) return NextResponse.next();
  if (req.nextUrl.pathname.startsWith("/api/")) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const url = new URL("/signin", req.url);
  url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/make/:path*", "/templates/:path*", "/studio/:path*",
    // everything that costs money or reads other websites
    "/api/design", "/api/shot", "/api/photo", "/api/generate", "/api/fill", "/api/plan",
    "/api/copy", "/api/scene", "/api/concepts", "/api/brand", "/api/product",
    "/api/design/:path*", "/api/title", "/api/ideas", "/api/transcribe",
  ],
};
