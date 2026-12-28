import type { Metadata } from "next";
import { SiteCheck } from "@/components/dots/SiteCheck";
import { JsonLd, breadcrumb } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Free check: can Google and AI see your site?",
  description: "Type your website and see six things Google and AI look for: access, a sitemap, a headline, labeled facts and search text. Free, no email.",
  alternates: { canonical: "/check" },
};

export default function CheckPage() {
  return (
    <section className="dots-page" data-ground="yellow">
      <JsonLd data={breadcrumb([{ name: "Home", path: "/" }, { name: "Free site check", path: "/check" }])} />
      <SiteCheck />
    </section>
  );
}
