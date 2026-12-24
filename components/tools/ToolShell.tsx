// The frame around every free tool page: top bar, breadcrumb, title, the tool, "more tools", footer.
import Link from "next/link";
import BackButton from "@/components/site/BackButton";
import type { ReactNode } from "react";
import { SiteFooter, SiteNav } from "@/components/site/SiteChrome";
import { TOOLS, toolBySlug } from "@/lib/tools/list";

type Props = { slug: string; title: ReactNode; sub: ReactNode; badges?: string[]; children: ReactNode };

export default function ToolShell({ slug, title, sub, badges = [], children }: Props) {
  const t = toolBySlug(slug);
  const more = TOOLS.filter((x) => x.slug !== slug).sort((a, b) => Number(b.live) - Number(a.live)).slice(0, 4);
  return (
    <div className="tl">
      <SiteNav active="tools" />
      <main className="tl-wrap">
        <div className="back-row tl-crumb"><BackButton fallback="/tools" /><nav aria-label="Breadcrumb" style={{ display: "flex", gap: 8 }}><Link href="/tools">Free tools</Link><span>/</span>{t.name}</nav></div>
        <header className="tl-head">
          <span className="tl-emoji" style={{ background: t.color }} aria-hidden="true">{t.emoji}</span>
          <div>
            <h1>{title}</h1>
            <p>{sub}</p>
            {!!badges.length && <ul className="tl-badges">{badges.map((b) => <li key={b}>{b}</li>)}</ul>}
          </div>
        </header>
        {children}
        <section className="tl-more">
          <h2>More free tools</h2>
          <div className="tl-cards">{more.map((x) => <ToolCard key={x.slug} slug={x.slug} />)}</div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function ToolCard({ slug, big }: { slug: string; big?: boolean }) {
  const t = toolBySlug(slug);
  const inner = (
    <>
      <span className="tc-emoji" style={{ background: t.color }} aria-hidden="true">{t.emoji}</span>
      <b>{t.name}</b>
      <span className="tc-blurb">{t.blurb}</span>
      <span className="tc-foot">
        {t.live ? <><i className="tc-free">Free</i>{t.ai && <i className="tc-ai">researches live</i>}</> : <i className="tc-soon">Coming soon</i>}
        {t.live && <span className="tc-go">Open →</span>}
      </span>
    </>
  );
  return t.live
    ? <Link href={`/tools/${t.slug}`} className={"tc" + (big ? " big" : "")} style={{ ["--c" as string]: t.color }}>{inner}</Link>
    : <div className="tc soon" style={{ ["--c" as string]: t.color }} aria-disabled="true">{inner}</div>;
}
