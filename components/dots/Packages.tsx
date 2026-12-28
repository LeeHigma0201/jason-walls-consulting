"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { PRICING_STATUS, PROPOSED_NOTE, type OfferTier } from "@/lib/offers";
import { payLink } from "@/lib/payments";

// Every package as one row: name and price. Tap for what you get, what you provide and what is left out.
// A link to /services#mvp opens that row.
export function Packages({ offers }: { offers: OfferTier[] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let timer = 0;
    const open = () => {
      const el = location.hash.length > 1 ? box.current?.querySelector<HTMLDetailsElement>(`[id="${CSS.escape(location.hash.slice(1))}"]`) : null;
      if (!el) return;
      el.open = true;
      // The router does its own scroll for the hash and cancels a smooth one, so go last and go at once.
      window.clearTimeout(timer);
      timer = window.setTimeout(() => el.scrollIntoView({ block: "start", behavior: "instant" }), 300);
    };
    // A second tap on the same link changes no hash, so listen for the tap as well.
    const tap = (e: MouseEvent) => { if ((e.target as Element | null)?.closest?.('a[href*="/services#"]')) window.setTimeout(open, 60); };
    open();
    window.addEventListener("hashchange", open);
    document.addEventListener("click", tap);
    return () => { window.clearTimeout(timer); window.removeEventListener("hashchange", open); document.removeEventListener("click", tap); };
  }, []);
  return (
    <div className="faqs" ref={box}>
      {offers.map((o) => {
        const pay = payLink(o);
        return (
          <details className="more pack" key={o.id} id={o.id}>
            <summary><span>{o.name}<small>{o.priceLabel}, {o.duration.toLowerCase()}</small></span></summary>
            <p>{o.short} Best for: {o.bestFor.charAt(0).toLowerCase() + o.bestFor.slice(1)}</p>
            <h3>You get</h3>
            <ul>{o.whatYouGet.map((w) => <li key={w}>{w}</li>)}</ul>
            <h3>You provide</h3>
            <ul>{o.youProvide.map((w) => <li key={w}>{w}</li>)}</ul>
            <h3>Not included</h3>
            <ul>{o.notForThis.map((w) => <li key={w}>{w}</li>)}</ul>
            {PRICING_STATUS === "proposed" && <p className="pdots-note">{o.priceLabel}, {PROPOSED_NOTE}</p>}
            <div className="job-links">
              <Link className="dots-btn" href={o.bookHref} aria-label={`Ask about ${o.name}`}>Ask about this</Link>
              {pay && <a className="dots-link" href={pay.href} rel="noopener">{pay.label}</a>}
            </div>
          </details>
        );
      })}
    </div>
  );
}
