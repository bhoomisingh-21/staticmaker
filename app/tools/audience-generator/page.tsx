import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import AudienceGen from "./AudienceGen";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Target audience generator for Indian D2C · burrow", description: "Free target audience generator: researched buyer segments for your product, with their pains, words, moments and Meta interest ideas to test." };

export default function Page() {
  return (
    <ToolShell slug="audience-generator" title={<>Who <em>actually</em> buys this?</>}
      sub="Four kinds of buyers for your product, looked up on Google: what bothers them, how they talk, and a Meta setup to start with." note="The first run is free without an account. After that, sign in and keep going for free.">
      <AudienceGen />
    </ToolShell>
  );
}
