import type { Metadata } from "next";
import { FAQ } from "@/lib/faq";
import { JsonLd, breadcrumb, faqSchema } from "@/lib/schema";
import { Closing } from "@/components/dots/Closing";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Is the price fixed, how long does it take, who owns it, what happens after launch, and who actually does the work. Answers from Jason Walls, an electrician in Louisville.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <>
      <JsonLd data={[faqSchema(), breadcrumb([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }])]} />
      <section className="dots-page" data-ground="yellow">
        <h1 className="dots-h dots-h-lg">Ask me anything.</h1>
        <div className="faqs">
          {FAQ.map((f) => (
            <details className="more" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <Closing title="Not here? Ask me." label="Write to me" />
    </>
  );
}
