import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Nine public routes. The /v preview picker is deliberately left out (noindex, Disallow: /v/).
// lastModified is the date each page's source last changed (git log on its page.tsx). Update a
// route's date when its content changes; no changeFrequency or priority, since neither is a fact.
const ROUTES: [string, string][] = [
  ["/", "2026-12-28"],
  ["/check", "2026-12-28"],
  ["/services", "2026-12-28"],
  ["/work", "2026-12-28"],
  ["/games", "2026-12-28"],
  ["/contact", "2026-12-28"],
  ["/process", "2026-12-28"],
  ["/about", "2026-12-28"],
  ["/faq", "2026-12-28"],
];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map(([path, modified]) => ({
    url: SITE.url + path,
    lastModified: new Date(modified),
  }));
}
