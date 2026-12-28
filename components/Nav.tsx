"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV, NAV_CTA, SITE } from "@/lib/site";

export function Nav() {
  const path = usePathname() ?? "/";
  return (
    <header className="nav-top">
      <div className="wrap nav-inner">
        <Link href="/" className="wordmark" aria-label="Jason Walls, home">
          <b>Jason Walls</b>
          <small>{SITE.tagline}</small>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {[...NAV, NAV_CTA].map((n) => (
            <Link key={n.href} href={n.href} className="nav-link" aria-current={path.startsWith(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
