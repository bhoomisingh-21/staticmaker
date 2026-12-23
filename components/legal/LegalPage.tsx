// Shared shell for the policy pages (Terms, Privacy, Refunds, Contact).
// The words are a starting draft: replace every [bracket] and have a lawyer or CA review before launch.
import Link from "next/link";
import type { ReactNode } from "react";
import "./legal.css";

export const CONTACT_EMAIL = "hello@yourdomain.com"; // ← your real support email
export const BUSINESS = "[Your registered business name]"; // ← as on your PAN / GST

export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="lg">
      <header className="lg-top"><Link href="/" className="lg-logo"><img src="/burrow-mark.svg" alt="" width={32} height={32} />burrow</Link><Link href="/make" className="lg-btn">Make an ad →</Link></header>
      <article className="lg-body">
        <h1>{title}</h1>
        <p className="lg-up">Last updated {updated}</p>
        {children}
      </article>
      <footer className="lg-foot"><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/refund">Refunds</Link><Link href="/contact">Contact</Link><span>© {new Date().getFullYear()} burrow</span></footer>
    </main>
  );
}
