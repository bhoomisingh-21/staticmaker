import Link from "next/link";
import { breatherLine } from "@/lib/content";

export default function Breather() {
  return (
    <section className="breather">
      <Link href="/templates" className="breather-link">
        {breatherLine}
      </Link>
    </section>
  );
}
