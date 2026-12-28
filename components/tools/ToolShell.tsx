// The frame around every free tool page: top bar, breadcrumb, title, the tool, "more tools", footer.
import Link from "next/link";
import BackButton from "@/components/site/BackButton";
import type { ReactNode } from "react";
import { SiteFooter, SiteNav } from "@/components/site/SiteChrome";
import { TOOLS, toolBySlug } from "@/lib/tools/list";
import { Scene } from "./Bunny";

type Props = { slug: string; title: ReactNode; sub: ReactNode; note?: string; children: ReactNode };

export default function ToolShell({ slug, title, sub, note, children }: Props) {
  const t = toolBySlug(slug);
  // the same kind of tool first, then the rest
  const more = TOOLS.filter((x) => x.live && x.slug !== slug).sort((a, b) => Number(b.group === t.group) - Number(a.group === t.group)).slice(0, 3);
  return (
    <div className="tl" style={{ ["--c" as string]: t.color }}>
      <SiteNav active="tools" />
      <div className="band"><div className="tl-wrap band-in"><div>
        <div className="tl-crumb"><BackButton fallback="/tools" /><nav aria-label="Breadcrumb"><Link href="/tools">Free tools</Link><span aria-hidden="true">/</span><span>{t.name}</span></nav></div>
        <header className="tl-head">
          <p className="tl-who">{t.who}</p>
          <h1>{title}</h1>
          <p>{sub}</p>
          {note && <p className="tl-fine">{note}</p>}
        </header></div>
        <Scene act={t.icon} />
      </div></div>
      <main className="tl-wrap tl-body">
        {children}
        <section className="tl-more">
          <h2>More free tools</h2>
          <div className="tc-g three">{more.map((x) => <ToolCard key={x.slug} slug={x.slug} />)}</div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function ToolCard({ slug }: { slug: string }) {
  const t = toolBySlug(slug);
  const inner = <><span className="tc-t"><i className="tc-who">{t.who}</i><b>{t.name}</b><span>{t.live ? t.blurb : "Coming soon"}</span></span><Scene act={t.icon} /></>;
  const p = { className: "tc", style: { ["--c" as string]: t.color } };
  return t.live ? <Link href={`/tools/${t.slug}`} {...p}>{inner}</Link> : <div {...p} aria-disabled="true">{inner}</div>;
}
