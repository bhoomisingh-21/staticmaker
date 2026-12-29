import "../../home.css";
import "../../home-suite.css";
import "../../home5.css";
import "../suite.css";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { COOKIE, readSession } from "@/lib/auth/session";
import Suite from "@/components/suite/Suite";

export const metadata: Metadata = {
  title: "Spy: see which ads your competitors are winning with | Burrow",
  description: "Burrow reads any brand's ads in Meta's Ad Library: how long each has run, the hook, the offer and where it sends people. Then make your version.",
};

export default async function Page() {
  const u = await readSession((await cookies()).get(COOKIE)?.value).catch(() => null);
  return <Suite tool="spy" user={u ? { name: u.name || u.email } : null} />;
}
