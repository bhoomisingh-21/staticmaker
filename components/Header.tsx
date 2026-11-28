import { nav } from "@/lib/content";

export default function Header() {
  return (
    <div className="header-bar">
    <header className="header">
      <a href="#top" className="logo">
        <span className="logo-mark" aria-hidden="true">m</span>
        makestatics
      </a>
      <nav className="nav" aria-label="Main">
        {nav.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
        <a href="#start" className="btn-ink">Free mein banao →</a>
      </nav>
    </header>
    </div>
  );
}
