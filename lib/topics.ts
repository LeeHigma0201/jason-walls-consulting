// Pages that answer one buyer question each. Prices come from lib/offers.ts, never typed here.
// Facts about the ChargeRight work trace to PORTFOLIO-EVIDENCE.md, section 10.
import { OFFERS } from "./offers";

const offer = (id: string) => OFFERS.find((o) => o.id === id)!;
const site = offer("launch-site");
const claude = offer("business-on-claude");

export type Topic = {
  path: string;
  nav: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  ground: "blue" | "yellow" | "mint";
  service: { name: string; type: string; offerId?: string };
  blocks: { h: string; items: string[] }[];
  faq: { q: string; a: string }[];
  more: { href: string; label: string }[];
};

export const TOPICS: Topic[] = [
  {
    path: "/websites",
    nav: "Websites for trades",
    title: "Websites for electricians and trades in Louisville, KY",
    description: `A website for an electrician, contractor or local shop: up to five pages, live in one week, ${site.priceLabel} fixed, on your own domain. Built by an electrician in Louisville.`,
    h1: "A website that brings in calls.",
    lead: `I build websites for electricians, contractors and local shops in Louisville and across the US. Up to five pages, live in a week, ${site.priceLabel} fixed, on your own domain.`,
    ground: "blue",
    service: { name: "Websites for trades and local shops", type: "Web design", offerId: site.id },
    blocks: [
      { h: "What you get.", items: site.whatYouGet },
      { h: "What I need from you.", items: site.youProvide },
    ],
    faq: [
      { q: "How much does a website for a trade business cost?", a: `My Launch Site is ${site.priceLabel}, one fixed price with no monthly plan. It is up to five pages, live in a week. An online store or customer accounts is a different package.` },
      { q: "Will it show up on Google and in AI answers?", a: "I set up the things they read: crawl access, a sitemap, clear headlines, labeled facts and search text. Nobody can promise a ranking or that an AI will quote you." },
      { q: "I already have a website. Can you check it?", a: "Yes. The free site check on this site looks at six things Google and AI read, and it does not ask for your email." },
    ],
    more: [{ href: "/check", label: "Check your site free" }, { href: "/found", label: "How I got my own app found" }],
  },
  {
    path: "/ai-paperwork",
    nav: "AI paperwork",
    title: "AI paperwork setup for trades and small shops, Louisville KY",
    description: `Estimates from site notes, invoices chased, timesheet photos typed into a spreadsheet. One to three AI workflows installed in two weeks, ${claude.priceLabel} fixed.`,
    h1: "Stop doing paperwork at night.",
    lead: `I set up one to three AI workflows for a small business, in two weeks, for ${claude.priceLabel} fixed. Estimates from site notes, invoices chased, a timesheet photo turned into a spreadsheet.`,
    ground: "mint",
    service: { name: "AI workflow setup for trades and small businesses", type: "AI consulting", offerId: claude.id },
    blocks: [
      { h: "What you get.", items: claude.whatYouGet },
      { h: "What I need from you.", items: claude.youProvide },
    ],
    faq: [
      { q: "What paperwork can AI take off a contractor?", a: "Estimates from site notes, invoices that need chasing, a photo of a handwritten timesheet typed into a spreadsheet, job summaries and replies written in your voice." },
      { q: "What happens when the AI can’t read something?", a: "It should stop and ask, not guess. The sample on the home page shows this: one start time is unreadable, so there is no total until you pick." },
      { q: "Do you work with businesses outside Louisville?", a: "Yes. The work is remote. I am in Louisville and happy to meet in person around here." },
    ],
    more: [{ href: "/ai-paperwork/sample", label: "See a sample job sheet" }, { href: "/services#business-on-claude", label: "See the package" }, { href: "/process", label: "How a job runs" }],
  },
  {
    path: "/found",
    nav: "Get found",
    title: "Get found by Google and AI answers (SEO and AEO)",
    description: "What I did to get my own app, ChargeRight, cited 25.1K times in AI answers and clicked 1.79K times from Google, with the dates and where each number comes from.",
    h1: "How my app got found.",
    lead: "AI answers cited ChargeRight 25.1K times from August 28 to November 27, 2026 (Bing Webmaster Tools). Google search sent it 1.79K clicks from August 30 to November 29, 2026 (Search Console).",
    ground: "yellow",
    service: { name: "Search and AI answer visibility (SEO and AEO)", type: "Search engine optimization" },
    blocks: [
      { h: "What I did.", items: [
        "Wrote more than 100 blog pages, each on one thing a homeowner asks about",
        "Labeled the facts in the code, so a machine can read who wrote it and what it is",
        "Published a sitemap and a plain-text summary for AI tools",
        "Told Bing about new and changed pages through IndexNow",
        "Made the build fail if an unapproved price or claim shows up",
      ] },
      { h: "What I do for you.", items: [
        "Check what Google and AI can read on your site today",
        "Fix what blocks them",
        "Write pages that answer what your customers actually ask, from what you know",
        "Show you the numbers from Google’s and Bing’s own tools",
      ] },
    ],
    faq: [
      { q: "Can you get my business quoted by ChatGPT or Google’s AI answers?", a: "I can make your pages readable and worth quoting. Nobody can promise that an AI will quote you, and I won’t." },
      { q: "What is AEO?", a: "Answer engine optimization: making it easy for an AI answer to find, understand and credit your page. It rests on the same basics as SEO." },
      { q: "Is this included with a website?", a: `The ${site.priceLabel} Launch Site includes schema and Google Business basics. For a site you already have, tell me the job and I will write the scope and price first.` },
    ],
    more: [{ href: "/check", label: "Check your site free" }, { href: "/websites", label: "Websites for trades" }],
  },
];

export const topic = (path: string) => TOPICS.find((t) => t.path === path)!;
