import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, homeJsonLd } from "@/lib/schema";
import { SITE } from "@/lib/site";
import { DotsHero } from "@/components/dots/DotsHero";
import { Sample } from "@/components/dots/Sample";
import { PriceDots } from "@/components/dots/PriceDots";
import { TOPICS } from "@/lib/topics";

export const metadata: Metadata = {
  title: { absolute: "Jason Walls · Apps and sites that get found by Google and AI" },
  description: SITE.description,
  alternates: { canonical: "/" },
};

// "Every dot is real": picked by Jason on 2026-12-28. The three numbers live in lib/proof.ts.
export default function HomePage() {
  return (
    <>
      <JsonLd data={homeJsonLd()} />
      <DotsHero />
      <Sample />
      <section className="dots-band">
        <PriceDots />
      </section>
      <section className="dots-band">
        <h2 className="dots-h">Pick your problem.</h2>
        <ul className="picks">
          {TOPICS.map((t) => (
            <li key={t.path} data-tone={t.ground}><Link href={t.path}>{t.nav}</Link></li>
          ))}
        </ul>
      </section>
      <section className="dots-band">
        <h2 className="dots-h">I built the app. Then I got it found.</h2>
        <p className="dots-lead">I’m an electrician-founder in Louisville. I wrote ChargeRight, put it on the App Store and got Google and AI to send people to it.</p>
        <div className="dots-row">
          <Link href="/contact" className="dots-btn">Tell me the job</Link>
          <Link href="/work" className="dots-link">See the work</Link>
        </div>
      </section>
    </>
  );
}
