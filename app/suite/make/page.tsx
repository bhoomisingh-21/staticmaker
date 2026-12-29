import "../../home.css";
import "../../home-suite.css";
import "../../home5.css";
import "../suite.css";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { COOKIE, readSession } from "@/lib/auth/session";
import Suite from "@/components/suite/Suite";

export const metadata: Metadata = {
  title: "Make: static ads from one product link | Burrow",
  description: "Paste your product link. Burrow reads your page, writes the hooks and builds ads that look like real posts, in every size.",
};

export default async function Page() {
  const u = await readSession((await cookies()).get(COOKIE)?.value).catch(() => null);
  return <Suite tool="make" user={u ? { name: u.name || u.email } : null} />;
}
