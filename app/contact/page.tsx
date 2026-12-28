import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd, breadcrumb, contactJsonLd } from "@/lib/schema";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell me what you need built. We have a free 20-minute call, then I send a written scope with a fixed price.",
  alternates: { canonical: "/contact" },
};

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ package?: string | string[]; site?: string | string[] }> }) {
  const sp = await searchParams;
  const site = one(sp.site);
  return (
    <section className="dots-page" data-ground="mint">
      <JsonLd data={[contactJsonLd(), breadcrumb([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])]} />
      <h1 className="vh">Tell me what you need built</h1>
      <ContactForm initialPackage={one(sp.package)} initialSite={/^[a-z0-9.-]{3,100}$/i.test(site) ? site : ""} />
      {SITE.email ? <p className="write-note">Prefer email? <a className="dots-link" href={`mailto:${SITE.email}`}>{SITE.email}</a></p> : null}
      {SITE.calLink ? <div className="embed"><iframe src={SITE.calLink} title="Book a free 20-minute call" loading="lazy" style={{ height: 560 }} /></div> : null}
    </section>
  );
}
