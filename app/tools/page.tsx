import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteNav } from "@/components/site/SiteChrome";
import { Kitchen } from "@/components/tools/Bunny";
import { ToolCard } from "@/components/tools/ToolShell";
import { TOOLS } from "@/lib/tools/list";
import "../site.css";
import "./tools.css";

export const metadata: Metadata = {
  title: "Free ad tools for D2C brands · burrow",
  description: "Free tools for Indian D2C brands: break-even ROAS and CAC calculator with GST, COD and RTO, ad hook generator, creative strategy, target audience, customer avatars, mood boards and a first month Meta ads plan.",
};

export default function ToolsHub() {
  return (
    <div className="tl">
      <SiteNav active="tools" />
      <div className="band dark"><div className="tl-wrap band-in">
        <header className="tl-head hub">
          <h1>What are we <em>cooking today?</em></h1>
          <p>Free tools for Indian D2C ads, with GST, COD, RTO and Hinglish already in the recipe.</p>
        </header>
        <Kitchen />
      </div></div>
      <main className="tl-wrap tl-body">
        <h2 className="sr">All the tools</h2>
        <div className="tc-g">{TOOLS.map((t) => <ToolCard key={t.slug} slug={t.slug} />)}</div>
        <section className="th-cta">
          <div><h2>Want the finished ad?</h2><p>Paste your product link and burrow makes the Meta ads and product photos.</p></div>
          <Link className="tl-btn" href="/make">Make an ad</Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
