import type { Metadata } from "next";
import Image from "next/image";
import { JsonLd, breadcrumb, aboutJsonLd } from "@/lib/schema";
import { A, STORE } from "@/lib/assets";
import { Closing } from "@/components/dots/Closing";
import { Courses } from "@/components/dots/Courses";
import { Dates } from "@/components/about/Dates";

export const metadata: Metadata = {
  title: "About",
  description:
    "I'm Jason Walls, an electrician in IBEW Local 369 in Louisville, Kentucky. I built ChargeRight, BendRight and ZombieWells with Claude Code and a crew of agents.",
  alternates: { canonical: "/about" },
};

const APPS = [
  { icon: A.crIcon, name: "ChargeRight", meta: "Free, version 4.0.1", href: STORE.chargeright },
  { icon: A.brIcon, name: "BendRight", meta: "$6.99, version 1.3", href: STORE.bendright },
];

// Jason's own job photos, sent December 28, 2026. Location data is stripped. No customer names or labels.
const JOB = [
  { src: "/photos/job-panel.jpg", alt: "Jason Walls beside an open electrical panel, with new wires hanging out of it." },
  { src: "/photos/job-smile.jpg", alt: "Jason Walls smiling in a stickered hard hat, under pipes and conduit." },
  { src: "/photos/job-sky.jpg", alt: "Jason Walls in a hard hat and safety vest against a clear blue sky." },
  { src: "/photos/job-harness.jpg", alt: "Jason Walls in dark glasses, a hard hat and a harness, below conduit on a wall." },
  { src: "/photos/job-racks.jpg", alt: "Jason Walls in an orange safety vest, below tall warehouse racks." },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={[breadcrumb([{ name: "Home", path: "/" }, { name: "About", path: "/about" }]), aboutJsonLd()]} />
      <section className="me" data-ground="coral">
        <div className="me-photo">
          <Image src={A.electrician} alt="Jason Walls in a hard hat and safety vest, holding a lockout lock in front of an electrical panel." fill preload sizes="(min-width:900px) 50vw, 100vw" />
        </div>
        <div className="me-copy">
          <h1 className="dots-h">I needed the tool. So I wrote it.</h1>
          <p className="dots-lead">I’m Jason Walls, electrician-founder in Louisville. I build with Claude Code and a crew of AI agents, from my phone.</p>
        </div>
      </section>
      <section className="dots-band">
        <h2 className="dots-h">On the App Store.</h2>
        <ul className="apps">
          {APPS.map((a) => (
            <li key={a.name}>
              <a href={a.href} rel="noopener"><Image src={a.icon} alt="" width={68} height={68} /><span><b>{a.name}</b><small>{a.meta}</small></span></a>
            </li>
          ))}
        </ul>
      </section>
      <Courses />
      <section className="shots" data-tone="yellow">
        <h2 className="dots-h">On the job.</h2>
        <ul>
          {JOB.map((p, i) => (
            <li key={p.src}><Image src={p.src} alt={p.alt} fill sizes={i ? "(min-width:900px) 25vw, 50vw" : "(min-width:900px) 50vw, 100vw"} /></li>
          ))}
        </ul>
      </section>
      <section className="dots-band" style={{ paddingBottom: 56 }}>
        <h2 className="dots-h">What I shipped in 2026.</h2>
        <Dates />
      </section>
      <section className="dots-band" style={{ paddingTop: 0 }}>
        <details className="more">
          <summary>The long version</summary>
          <p>I’m an electrician in IBEW Local 369 in Louisville, Kentucky. On a job you learn what the work needs, which is not always what the brochure says.</p>
          <p>When AI made it possible for one person to build real software, I started with the tool I wished I’d had on the job, a load calculation a homeowner could run before paying for a panel upgrade they didn’t need. I wrote that engine, and it became ChargeRight. I also built BendRight, and a public map of leaking oil wells with a Texas attorney.</p>
          <p>An independent verifier checks the work my agents build.</p>
          <p>The Sunday Times asked for a call, and Anthropic reached out. No outlet has published a piece.</p>
        </details>
      </section>
      <Closing />
    </>
  );
}
