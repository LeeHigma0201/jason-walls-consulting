import type { Metadata } from "next";
import { Packages } from "@/components/dots/Packages";
import { PriceDots } from "@/components/dots/PriceDots";
import { Closing } from "@/components/dots/Closing";
import { FixesFact, PaymentFacts } from "@/components/services/ServiceFacts";
import { ONE_TIME_OFFERS, OFFERS, PRICING_STATUS, PROPOSED_NOTE } from "@/lib/offers";
import { JsonLd, breadcrumb, servicesJsonLd } from "@/lib/schema";

// Lowest one-time price, read from OFFERS at render time (never typed here).
const lowest = Math.min(...ONE_TIME_OFFERS.map((o) => o.priceNum ?? o.priceMin ?? Infinity));
const lowestLabel = `$${lowest.toLocaleString("en-US")}`;

export const metadata: Metadata = {
  title: "Prices: sites, AI workflows, MVPs, iOS apps",
  description: `Fixed-price packages from ${lowestLabel} for trades and small shops.${PRICING_STATUS === "proposed" ? ` Prices are ${PROPOSED_NOTE}.` : ""}`,
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumb([{ name: "Home", path: "/" }, { name: "Prices", path: "/services" }]),
          servicesJsonLd(OFFERS),
        ]}
      />

      <section className="dots-band">
        <PriceDots heading="h1" />
        <p className="dots-lead">The quote is the price. It only changes if you sign off on a change.</p>
      </section>

      <section className="dots-band">
        <h2 className="dots-h">What you get.</h2>
        <Packages offers={OFFERS} />
      </section>

      <section className="dots-band facts">
        <h2 className="dots-h">How you pay.</h2>
        <PaymentFacts />
        <FixesFact />
      </section>

      <Closing title="Which one is closest?" />
    </>
  );
}
