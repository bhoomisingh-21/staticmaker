import "../../home.css";
import "../../home-suite.css";
import "../../home5.css";
import "../suite.css";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { COOKIE, readSession } from "@/lib/auth/session";
import Suite from "@/components/suite/Suite";

export const metadata: Metadata = {
  title: "Analyze: know which ads to kill, inside Ads Manager | Burrow",
  description: "Burrow tags every ad inside Meta Ads Manager, Breakthrough to Kill, with the reason in plain words.",
};

export default async function Page() {
  const u = await readSession((await cookies()).get(COOKIE)?.value).catch(() => null);
  return <Suite tool="analyze" user={u ? { name: u.name || u.email } : null} />;
}
