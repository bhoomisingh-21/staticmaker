// The top bar and bottom bar shared by sign-in, templates and the free tools (styles in app/site.css)
import Link from "next/link";
import { TOOLS } from "@/lib/tools/list";

export function SiteNav({ active }: { active?: "templates" | "tools" }) {
  return (
    <header className="sn">
      <div className="sn-in">
        <Link className="sn-logo" href="/"><img src="/burrow-mark.svg" alt="" width={30} height={30} />burrow</Link>
        <nav aria-label="Main">
          <Link className={active === "templates" ? "on" : ""} href="/templates">Templates</Link>
          <Link className={active === "tools" ? "on" : ""} href="/tools">Free tools</Link>
          <Link href="/#pricing">Pricing</Link>
        </nav>
        <Link className="sn-cta" href="/make">Make an ad →</Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="sf">
      <div className="sf-tools">
        <b>Free tools</b>
        <nav aria-label="Free tools">{TOOLS.map((t) => <Link key={t.slug} href={`/tools/${t.slug}`}>{t.emoji} {t.name}</Link>)}</nav>
      </div>
      <div className="sf-in">
        <span>© 2026 burrow Private Limited · Made in Mumbai for Indian D2C brands</span>
        <nav aria-label="Footer"><Link href="/tools">Free tools</Link><Link href="/templates">Templates</Link><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms of use</Link><Link href="/refund">Cancellation &amp; refunds</Link><Link href="/contact">Contact us</Link></nav>
      </div>
    </footer>
  );
}
