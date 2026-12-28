import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd, breadcrumb, contactJsonLd } from "@/lib/schema";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell me about the job. We have a free 20-minute call, then I send a written scope with a fixed price.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ package?: string }> }) {
  const sp = await searchParams;
  const initialPackage = typeof sp.package === "string" ? sp.package : "";
  return (
    <>
      <JsonLd data={[contactJsonLd(), breadcrumb([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])]} />
      <section className="section ph" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="split">
            <div className="span-7">
              <p className="kicker">Contact</p>
              <h1 className="display h1" style={{ margin: "12px 0 0" }}>Tell me about the job.</h1>
              <p className="lede" style={{ margin: "16px 0 24px" }}>
                Write a few lines and pick the package closest to it, or say you aren’t sure. I read every message myself.
              </p>
              <ContactForm initialPackage={initialPackage} />
            </div>
            <aside className="span-5">
              <div className="card sr stack">
                <h2 className="display h3" style={{ margin: 0 }}>What happens next</h2>
                <p style={{ margin: 0 }}>
                  We have a 20-minute call. Then I send a written scope with a fixed price, and nothing starts until you agree to it.
                </p>
                {SITE.email ? (
                  <p style={{ margin: 0 }}>
                    Prefer email? Write to <a className="text-link" href={`mailto:${SITE.email}`}>{SITE.email}</a>
                  </p>
                ) : null}
                {SITE.calLink ? (
                  <div className="embed">
                    <iframe src={SITE.calLink} title="Book a free 20-minute call" loading="lazy" style={{ height: 560 }} />
                  </div>
                ) : null}
                <p style={{ margin: 0, color: "var(--text-mid)" }}>I’m in Louisville and happy to meet around here.</p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
