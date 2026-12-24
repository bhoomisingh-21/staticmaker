import type { Metadata } from "next";
import Link from "next/link";
import BackButton from "@/components/site/BackButton";
import { SiteFooter, SiteNav } from "@/components/site/SiteChrome";
import { ToolCard } from "@/components/tools/ToolShell";
import { TOOLS } from "@/lib/tools/list";
import "../site.css";
import "./tools.css";

export const metadata: Metadata = {
  title: "Free ad tools for D2C brands · burrow",
  description: "Free tools for Indian D2C brands: a research-based hook generator, creative strategy machine, target audience generator, mood board, customer avatar map, Meta ads guide and break-even ROAS calculator.",
};

export default function ToolsHub() {
  const live = TOOLS.filter((t) => t.live), soon = TOOLS.filter((t) => !t.live);
  return (
    <div className="tl">
      <SiteNav active="tools" />
      <main className="tl-wrap">
        <div className="back-row" style={{ paddingTop: 22 }}><BackButton /></div>
        <section className="th-hero">
          <p className="tl-hand">free tools · made for Indian D2C</p>
          <h1>Free tools for <em>scroll-stopping</em> ads.</h1>
          <p>Not templates. The AI tools search Google for your category first: competitors, reviews, what buyers actually say. Then they write.</p>
        </section>
        <div className="tl-cards hub live">{live.map((t, i) => <ToolCard key={t.slug} slug={t.slug} big={i < 2} />)}</div>
        {!!soon.length && <><h2 className="th-h2">Coming next</h2><div className="tl-cards hub">{soon.map((t) => <ToolCard key={t.slug} slug={t.slug} />)}</div></>}
        <section className="th-cta">
          <h2>Want the whole ad, not just the words?</h2>
          <p>Paste your product link. burrow makes finished Meta ads and studio product photos.</p>
          <Link className="tl-btn" href="/make">Make my first ad →</Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
