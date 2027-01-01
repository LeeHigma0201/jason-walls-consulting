import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/dots/Closing";
import { JsonLd, breadcrumb, topicJsonLd } from "@/lib/schema";
import type { Topic } from "@/lib/topics";

export const topicMetadata = (t: Topic): Metadata => ({
  title: t.title,
  description: t.description,
  alternates: { canonical: t.path },
});

// Server component: every word is in the first HTML, folded answers included.
export function TopicPage({ t }: { t: Topic }) {
  return (
    <>
      <JsonLd data={[breadcrumb([{ name: "Home", path: "/" }, { name: t.nav, path: t.path }]), ...topicJsonLd(t)]} />
      <section className="dots-page topic" data-ground={t.ground}>
        <h1 className="dots-h dots-h-lg">{t.h1}</h1>
        <p className="dots-lead">{t.lead}</p>
        <div className="dots-row">
          <Link href={t.service.offerId ? `/contact?package=${t.service.offerId}` : "/contact"} className="dots-btn">Tell me the job</Link>
          {t.more.map((m) => <Link key={m.href} href={m.href} className="dots-link">{m.label}</Link>)}
        </div>
      </section>
      <section className="dots-band">
        <div className="faqs">
          {t.blocks.map((b, i) => (
            <details className="more" key={b.h} open={i === 0}>
              <summary>{b.h}</summary>
              <ul>{b.items.map((x) => <li key={x}>{x}</li>)}</ul>
            </details>
          ))}
        </div>
      </section>
      <section className="dots-band">
        <h2 className="dots-h">Owners ask.</h2>
        <div className="faqs">
          {t.faq.map((f) => (
            <details className="more" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <Closing />
    </>
  );
}
