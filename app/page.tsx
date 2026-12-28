import "./home.css";
import "./home-suite.css";
import "./home5.css";
import { cookies } from "next/headers";
import { COOKIE, readSession } from "@/lib/auth/session";
import Home from "@/components/home/Home";

export default async function Page() {
  // signed in? the header then says "Open burrow" instead of "Start free"
  const u = await readSession((await cookies()).get(COOKIE)?.value).catch(() => null);
  return <Home user={u ? { name: u.name || u.email, picture: u.picture || "" } : null} />;
}
