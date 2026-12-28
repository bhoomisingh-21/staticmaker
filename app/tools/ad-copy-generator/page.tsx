import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import AdCopy from "./AdCopy";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = {
  title: "Primary text & headline generator for Meta ads · Burrow",
  description: "Free Meta ad copy generator for Indian D2C brands. It researches your category on Google, then writes primary text, headlines and descriptions, previewed like a real feed ad. Write more as often as you like.",
};

export default function Page() {
  return (
    <ToolShell slug="ad-copy-generator" title={<>Primary text and headlines that <em>get read.</em></>}
      sub="Burrow reads what buyers and competitors say first, then writes 4 full ads and 10 headlines, previewed the way Meta shows them. Not feeling it? Write more." note="The first run is free without an account. Writing more is free too.">
      <AdCopy />
    </ToolShell>
  );
}
