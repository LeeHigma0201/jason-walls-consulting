import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { A } from "@/lib/assets";
import { CLIPS, GAMES } from "@/lib/games";
import { WORK } from "@/lib/work";
import { Closing } from "@/components/dots/Closing";
import { Job } from "@/components/dots/Job";
import { JsonLd, breadcrumb, workJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Work",
  description:
    "What I have built and where each one stands: ChargeRight (web and iOS), BendRight (iOS), ZombieWells (web), a client site for a real estate agent, and the tooling behind a one-person shop.",
  alternates: { canonical: "/work" },
};

const bySlug = (slug: string) => WORK.find((w) => w.slug === slug)!;

const STAGE: Record<string, string> = { Live: "In use", Beta: "In beta", Lab: "Prototype" };

export default function WorkPage() {
  const shop = ["shop-tooling", "inspectright", "lab"].map(bySlug);
  return (
    <>
      <JsonLd data={[breadcrumb([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }]), workJsonLd(WORK)]} />
      <h1 className="vh">Four things I built that you can open today</h1>
      <Job
        first w={bySlug("chargeright")} tone="mint" line="Can your panel take an EV charger? It tells you."
        pics={[
          { src: "/dots/cr-01-phone.jpg", w: 600, h: 1240, alt: "ChargeRight on iPhone: a 200A panel at 52% utilization with 54A available and the label Ready for EV Charger." },
          { src: "/dots/cr-02-phone.jpg", w: 600, h: 1240, alt: "ChargeRight on iPhone: the step that asks for a photo of the electrical panel." },
        ]}
      />
      <Job
        w={bySlug("bendright")} tone="yellow" line="Conduit bending math, on your phone."
        pics={[
          { src: A.br02, w: 800, h: 1734, alt: "BendRight on iPhone: offset marks, 2 1/4 inches between marks, with the finished offset and the marks on the stick." },
          { src: A.br01, w: 800, h: 1734, alt: "BendRight on iPhone: the offset bend screen with a strut to box knockout rise of 1 1/8 inch at a 30 degree angle." },
        ]}
      />
      <Job
        w={bySlug("zombiewells")} tone="coral" line="Leaking Texas oil wells, on the record. First version built in a day."
        pics={[{ src: "/dots/zombiewells.jpg", w: 780, h: 1500, alt: "The zombiewells.com home page on a phone: Abandoned oil wells are poisoning Texas land and water." }]}
      />
      <Job
        w={bySlug("liveinflorida")} tone="blue" line="A client’s site. Live eight days after I started."
        pics={[{ src: "/dots/client-site.jpg", w: 780, h: 1308, alt: "The client’s real estate site on a phone, showing the areas the agent works, with a photo of the pier at Clearwater." }]}
      />
      <section className="reel" data-tone="yellow" id="games">
        <div className="reel-copy">
          <h2 className="dots-h">And {GAMES.length} games.</h2>
          <Link href="/games" className="dots-btn">Watch them play</Link>
        </div>
        <ul>
          {CLIPS.map((g) => (
            <li key={g.key}><Image src={`/games/tile-${g.key}.jpg`} alt={g.name} width={480} height={480} sizes="(min-width:900px) 17vw, 33vw" /></li>
          ))}
        </ul>
      </section>
      <section className="dots-band">
        <h2 className="dots-h">Still in the shop.</h2>
        <div className="faqs">
          {shop.map((w) => (
            <details className="more" key={w.slug} id={w.slug}>
              <summary>{w.name}</summary>
              <p><b>{STAGE[w.stage[0]] ?? w.stage[0]}.</b> {w.summary}</p>
              {w.links.map((l) => <p key={l.href}><a className="dots-link" href={l.href} rel="noopener">{l.label}</a></p>)}
            </details>
          ))}
        </div>
      </section>
      <Closing />
    </>
  );
}
