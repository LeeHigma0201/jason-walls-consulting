import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import "./dots.css";

import { JsonLd, personSchema, websiteSchema } from "@/lib/schema";
import { SITE } from "@/lib/site";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { LookPicker } from "@/components/LookPicker";
import { Reveal } from "@/components/Reveal";

// Self-hosted (latin subsets from Google Fonts, variable files): no third-party font request at runtime.
const jbm = localFont({ src: "./fonts/JetBrainsMono.woff2", weight: "100 800", variable: "--font-jbm", display: "swap" });
const slab = localFont({ src: "./fonts/RobotoSlab.woff2", weight: "100 900", variable: "--font-slab", display: "swap" });
const plex = localFont({ src: "./fonts/IBMPlexSans.woff2", weight: "100 700", variable: "--font-plex", display: "swap" });

export const metadata: Metadata = {
  // Proves ownership to Google Search Console and Bing Webmaster Tools. Keep both: removing a tag unverifies the site.
  verification: {
    google: "Oq8LOTCjLZYEWlSxiL2cQSuArCTLOuxXm6XxqgCH7sk",
    other: { "msvalidate.01": "25CD14DFEC8B126883D1EB9FD88A02C0" },
  },
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} · ${SITE.tagline}`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  // No title/description here on purpose: Next fills og/twitter title and description from each page's own
  // title and description, so a shared /services link previews as Prices, not as the home page.
  // Canonical is set per page (the home page sets "/"), so pages without one do not claim "/".
  // The still is app/opengraph-image.png. Apple Messages plays the video; its first frame is the still.
  // Next does not make this address absolute, so it is spelled out. Phones keep an old video by its address, so give a new one a new file name.
  openGraph: {
    type: "website", siteName: SITE.name, locale: "en_US",
    videos: [{ url: `${SITE.url}/og/dots-1.mp4`, type: "video/mp4", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", creator: "@walls_jason1" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#ff6a45", width: "device-width", initialScale: 1 };

// If Reveal has not mounted after 2.5s, show everything (sr-off). When it does mount later, drop sr-off so scroll-in resumes.
const REVEAL_GATE =
  "var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(d.hasAttribute('data-reveal'))return;d.classList.add('sr-off');new MutationObserver(function(m,o){if(d.hasAttribute('data-reveal')){d.classList.remove('sr-off');o.disconnect()}}).observe(d,{attributes:true,attributeFilter:['data-reveal']})},2500)";

// Keep the UTM/ref tags from whichever page a visitor lands on, so ContactForm can send them later.
const UTM_CAPTURE =
  "try{var q=new URLSearchParams(location.search),o={},n=0;['utm_source','utm_medium','utm_campaign','utm_content','utm_term','ref'].forEach(function(k){var v=q.get(k);if(v){o[k]=v;n++}});if(n)localStorage.setItem('utm',JSON.stringify(o))}catch(e){}";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={`${jbm.variable} ${plex.variable} ${slab.variable}`}>
      <head>
        {/* Reveal is gated on html.js so a script failure hides nothing. If Reveal does not mount within 2.5s, show everything. */}
        <script dangerouslySetInnerHTML={{ __html: REVEAL_GATE }} />
        <script dangerouslySetInnerHTML={{ __html: UTM_CAPTURE }} />
      </head>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <JsonLd data={[personSchema(), websiteSchema()]} />
        <LookPicker />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <Reveal />
        <Analytics />
      </body>
    </html>
  );
}
