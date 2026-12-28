"use client";
import Link from "next/link";
import { useState } from "react";
import { OFFERS, PRICING_STATUS, PROPOSED_NOTE, type OfferTier } from "@/lib/offers";

// Packages as circles: the area of each circle is its price. Figures come from lib/offers.ts only.
// x and y are the circle's center in percent of the board; the board is 390 by 480 units.
// A new price changes a circle's size, so check on a phone that no two circles touch.
const PLACE: Record<string, { name: string; x: number; y: number; color: string }> = {
  "mvp": { name: "Web app", x: 130, y: 122, color: "coral" },
  "ios-app": { name: "iPhone app", x: 280, y: 308, color: "mint" },
  "business-on-claude": { name: "Claude setup", x: 86, y: 322, color: "yellow" },
  "launch-site": { name: "Website", x: 313, y: 118, color: "blue" },
  "care": { name: "Care Plan", x: 88, y: 440, color: "white" },
};
const amount = (o: OfferTier) => o.priceNum ?? o.priceMin ?? 0;
const short = (o: OfferTier) => {
  const n = amount(o);
  return `$${n >= 1000 ? `${n / 1000}K` : n}${o.priceMin !== undefined ? "+" : ""}`;
};
const cq = (n: number) => `${((n / 390) * 100).toFixed(3)}cqw`;

export function PriceDots({ heading: H = "h2" }: { heading?: "h1" | "h2" }) {
  const list = OFFERS.filter((o) => PLACE[o.id]);
  const [id, setId] = useState("mvp");
  return (
    <div className="pdots">
      <H className="dots-h">What it costs.</H>
      <div className="pdots-in">
        <div className="pdots-board" role="group" aria-label="Pick a package">
          <div className="pdots-area">
            {list.map((o) => {
              const p = PLACE[o.id], d = 2 * 1.0407 * Math.sqrt(amount(o)), small = d < 90;
              return (
                <button
                  key={o.id} type="button" aria-pressed={o.id === id} onClick={() => setId(o.id)}
                  aria-label={`${o.name}, ${o.priceLabel}${PRICING_STATUS === "proposed" ? `, ${PROPOSED_NOTE}` : ""}`}
                  className={`pdot pdot-${p.color}`}
                  style={{ left: cq(p.x - d / 2), top: cq(p.y - d / 2), width: cq(d), height: cq(d), fontSize: cq(d / 4.1) }}
                >
                  {small
                    ? <span className="pdot-side"><b>{short(o)} a month</b><small>{p.name}</small></span>
                    : <><b>{short(o)}</b><small style={{ fontSize: cq(d > 180 ? 19 : 15) }}>{p.name}</small></>}
                </button>
              );
            })}
          </div>
        </div>
        <div className="pdots-detail" aria-live="polite">
          {list.map((o) => (
            <div key={o.id} hidden={o.id !== id}>
              <h3 className="dots-h3">{o.name}</h3>
              <p>{o.priceLabel}. {o.short}</p>
              {PRICING_STATUS === "proposed" && <p className="pdots-note">{PROPOSED_NOTE}</p>}
              <Link href={`/services#${o.id}`} className="dots-link">See what you get</Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
