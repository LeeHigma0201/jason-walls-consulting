// Site-wide constants. Facts here must trace to PORTFOLIO-EVIDENCE.md.

export const SITE = {
  name: "Jason Walls",
  url: "https://jason-walls.vercel.app", // no custom domain yet (Vercel project `jason-walls`)
  tagline: "Apps and sites that get found",
  description:
    "I build websites, web apps, iPhone apps and AI workflows that Google and AI can find. I'm an electrician-founder in Louisville with two apps on the App Store.",
  // Public address, from the environment only. Empty = no address shown; the form is the only route.
  // (hi@jasonwalls.work is not live: the domain is unregistered, so no default is hard-coded.)
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  // Set to a Cal.com / Calendly URL to show the booking embed on /contact. Empty = email-only.
  calLink: process.env.NEXT_PUBLIC_CAL_LINK ?? "",
  location: "Louisville, Kentucky",
  x: "https://x.com/walls_jason1",
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "",
  github: "https://github.com/LeeHigma0201",
  appStoreDeveloper: "https://apps.apple.com/us/developer/jason-lloyd-walls/id1855640312",
};

// Top bar order at 820px and up. Phones open the same list, plus NAV_MORE, from the Menu button. The label is "Prices"; the route stays /services.
export const NAV = [
  { href: "/services", label: "Prices" },
  { href: "/work", label: "Work" },
  { href: "/process", label: "Process" },
  { href: "/about", label: "About" },
] as const;

export const NAV_CTA = { href: "/contact", label: "Tell me the job" } as const;

// Phone menu only: pages the wide top bar has no room for.
export const NAV_MORE = [
  { href: "/websites", label: "Websites for trades" },
  { href: "/ai-paperwork", label: "AI paperwork" },
  { href: "/found", label: "Get found" },
  { href: "/games", label: "Games" },
  { href: "/check", label: "Free site check" },
  { href: "/faq", label: "FAQ" },
] as const;

// Footer column 2.
export const FOOTER_NAV = [
  ...NAV,
  { href: "/websites", label: "Websites for trades" },
  { href: "/ai-paperwork", label: "AI paperwork" },
  { href: "/found", label: "Get found" },
  { href: "/games", label: "Games" },
  { href: "/check", label: "Free site check" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
] as const;
