// Shared shell for the policy pages (Privacy, Terms, Cancellation & refunds, Data deletion, Contact).
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter, SiteNav } from "@/components/site/SiteChrome";
import "@/app/site.css";
import "./legal.css";

export const OPERATOR = "burrow Private Limited";
export const CONTACT_EMAIL = "tryburrow@gmail.com";
export const CITY = "Mumbai, Maharashtra, India";
export const UPDATED = "24 December 2026";

export const Mail = () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

type Props = { title: string; intro?: ReactNode; toc?: [string, string][]; children: ReactNode };

export default function LegalPage({ title, intro, toc = [], children }: Props) {
  return (
    <div className="lg">
      <SiteNav />
      <main className="lg-wrap">
        <nav className="lg-side" aria-label="Policies">
          <b>Policies</b>
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/terms">Terms of use</Link>
          <Link href="/refund">Cancellation &amp; refunds</Link>
          <Link href="/data-deletion">Data deletion</Link>
          <Link href="/contact">Contact us</Link>
          {!!toc.length && <><b className="lg-on">On this page</b>{toc.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}</>}
        </nav>
        <article className="lg-body">
          <h1>{title}</h1>
          <p className="lg-up">Last updated {UPDATED}</p>
          {intro && <div className="lg-intro">{intro}</div>}
          {children}
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
