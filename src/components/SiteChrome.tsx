import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

type Section = "home" | "studio" | "composer";

export function SiteHeader({ section }: { section: Section }) {
  return <header className="site-header">
    <div className="site-header-inner">
      <Link href="/" className="site-wordmark" aria-label="Chibi World home">
        <span className="site-mark" aria-hidden="true">cw<span>✦</span></span>
        <span>Chibi World<small>Character workshop</small></span>
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        <Link href="/studio" aria-current={section === "studio" ? "page" : undefined}>Character Studio</Link>
        <Link href="/composer" aria-current={section === "composer" ? "page" : undefined}>Banner Composer</Link>
        <ThemeToggle />
      </nav>
    </div>
  </header>;
}

export function SiteFooter() {
  return <footer className="site-footer">
    <span>Chibi World <span aria-hidden="true">✦</span> Character workshop</span>
    <Link href="/">Back to the workshop ↑</Link>
  </footer>;
}
