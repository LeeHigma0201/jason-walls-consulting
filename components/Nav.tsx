"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV, NAV_CTA, NAV_MORE, SITE } from "@/lib/site";

// One list of links. From 820px it is the top bar; below that the Menu button opens it.
export function Nav() {
  const path = usePathname() ?? "/";
  const [openOn, setOpenOn] = useState<string | null>(null); // the page the menu was opened on, so moving to another page closes it
  const open = openOn === path;
  if (openOn !== null && !open) setOpenOn(null); // moved to another page: forget it, so Back does not reopen the menu
  const root = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpenOn(null); button.current?.focus(); } };
    const onAway = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpenOn(null); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onAway);
    document.addEventListener("focusin", onAway);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onAway);
      document.removeEventListener("focusin", onAway);
    };
  }, [open]);

  const item = (n: { href: string; label: string }, extra = "") => (
    <Link key={n.href} href={n.href} className={`nav-link${extra}`} aria-current={path.startsWith(n.href) ? "page" : undefined} onClick={() => setOpenOn(null)}>
      {n.label}
    </Link>
  );
  return (
    <header className="nav-top" ref={root}>
      <div className="wrap nav-inner">
        <Link href="/" className="wordmark">
          <b>Jason Walls</b>
          <small>{SITE.tagline}</small>
        </Link>
        <button ref={button} type="button" className="nav-menu" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpenOn(open ? null : path)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav id="site-menu" className={`nav-links${open ? " open" : ""}`} aria-label="Primary">
          {NAV.map((n) => item(n))}
          {NAV_MORE.map((n) => item(n, " nav-more"))}
          {item(NAV_CTA)}
        </nav>
      </div>
    </header>
  );
}
