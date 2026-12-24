import type { Metadata } from "next";
import ToolShell from "@/components/tools/ToolShell";
import Discount from "./Discount";
import "../../site.css";
import "../tools.css";

export const metadata: Metadata = { title: "Discount line maker · burrow", description: "Turn your MRP and sale price into offer lines for your ad." };

export default function Page() {
  return (
    <ToolShell slug="discount-calculator" title={<>Offer lines that <em>add up.</em></>} sub="Your MRP and sale price, turned into offer lines you can paste into your ad." badges={["No sign-in"]}>
      <Discount />
    </ToolShell>
  );
}
