import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteNav } from "@/components/site/SiteChrome";
import { Kitchen } from "@/components/tools/Bunny";
import { ToolCard } from "@/components/tools/ToolShell";
import { TOOLS } from "@/lib/tools/list";
import "../site.css";
import "./tools.css";

export const metadata: Metadata = {
  title: "Free Meta ad tools for D2C brands · Burrow",
  description: "8 free tools for Indian D2C teams: break-even ROAS and CAC with GST, COD and RTO, primary text and headline generator, hook generator, creative strategy, target audiences, customer avatars, mood boards and a first month Meta ads plan.",
};

export default function ToolsHub() {
  return (
    <div className="tl">
      <SiteNav active="tools" />
      <div className="band dark"><div className="tl-wrap band-in">
        <header className="tl-head hub">
          <div className="tl-crumb hub-back"><Link className="back-btn" href="/">← Back to home</Link></div>
          <p className="tl-who">8 free tools · no card, no catch</p>
          <h1>The free kit for <em>everyone on your ad team.</em></h1>
          <p>Founders checking the maths, copywriters chasing a headline, editors who need a hook, designers planning a shoot. Each tool does one job well, built for Indian D2C, with GST, COD, RTO and Hinglish already counted in.</p>
        </header>
        <Kitchen />
      </div></div>
      <main className="tl-wrap tl-body">
        <h2 className="sr">All the tools</h2>
        <div className="tc-g">{TOOLS.map((t) => <ToolCard key={t.slug} slug={t.slug} />)}</div>
        <section className="th-cta">
          <div><h2>Done planning? Make the ad.</h2><p>Paste your product link and Burrow turns it into ready-to-run Meta ads and studio product photos.</p></div>
          <Link className="tl-btn" href="/make">Make an ad</Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
