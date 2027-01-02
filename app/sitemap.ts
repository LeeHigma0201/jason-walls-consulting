import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Twelve public routes. The /v preview picker is deliberately left out (noindex, Disallow: /v/).
// lastModified is the date each page's source last changed (git log on its page.tsx). Update a
// route's date when its content changes; no changeFrequency or priority, since neither is a fact.
const ROUTES: [string, string][] = [
  ["/", "2027-01-01"],
  ["/websites", "2027-01-01"],
  ["/ai-paperwork", "2027-01-01"],
  ["/ai-paperwork/sample", "2027-01-01"],
  ["/found", "2027-01-01"],
  ["/check", "2027-01-01"],
  ["/services", "2026-12-28"],
  ["/work", "2027-01-01"],
  ["/games", "2026-12-28"],
  ["/contact", "2026-12-28"],
  ["/process", "2026-12-28"],
  ["/about", "2027-01-01"],
  ["/faq", "2027-01-01"],
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map(([path, modified]) => ({
    url: SITE.url + path,
    lastModified: new Date(modified),
  }));
}
