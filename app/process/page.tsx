import type { Metadata } from "next";
import { Closing } from "@/components/dots/Closing";
import { Steps } from "@/components/dots/Steps";
import { JsonLd, breadcrumb, processJsonLd } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Process",
  description:
    "How a job runs: a free 20-minute call, a written brief, a fixed quote, the build, launch on accounts in your name, and care if you want it.",
  alternates: { canonical: "/process" },
};

const STEPS = [
  {
    name: "Discovery call",
    short: "Twenty minutes, free. If a package isn’t right for you, I say so.",
    text: "Twenty minutes and free. You tell me what you want built, and I will say on the call if a package is not right for you.",
  },
  {
    name: "Scoped brief",
    short: "I write what we build, what we don’t, and the price. You read it first.",
    text: "I write down what we build, what we do not build, what you provide, and the price. You read it before anything starts.",
  },
  {
    name: "Fixed quote",
    short: "The quote is the price. More scope means a written change order, and you decide.",
    text: "The quote is the price. If you add scope mid-build I send a written change order first and you decide. You pay 50% to start, or 40% on an MVP or iOS job.",
  },
  {
    name: "Build",
    short: "On app jobs you get a preview every week.",
    text: "On MVP and iOS jobs you get a preview every week, a link for web or a TestFlight build for iOS.",
  },
  {
    name: "Launch",
    short: "It goes live on accounts in your name. You own all of it.",
    text: "Everything goes live on accounts in your name, and you own all of it.",
  },
  {
    name: "Care",
    short: "If you want it, the Care Plan keeps it running.",
    text: "If you want it, the Care Plan keeps it running.",
    link: { href: "/services#care", label: "See the Care Plan" },
  },
];

const CHECKS = ["Agents build it.", "A separate checker tests it.", "I approve it."];

export default function ProcessPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumb([{ name: "Home", path: "/" }, { name: "Process", path: "/process" }]),
          processJsonLd(STEPS.map((s) => ({ name: s.name, text: s.text }))),
        ]}
      />
      <section className="dots-page" data-ground="blue">
        <h1 className="dots-h dots-h-lg">Six steps to live.</h1>
        <Steps steps={STEPS} />
        <details className="more">
          <summary>All six, in full</summary>
          {STEPS.map((s, i) => <p key={s.name}><b>{i + 1}. {s.name}.</b> {s.text}</p>)}
        </details>
      </section>
      <section className="dots-band">
        <h2 className="dots-h">Nothing ships on one look.</h2>
        <ol className="trio">{CHECKS.map((c) => <li key={c}>{c}</li>)}</ol>
      </section>
      <Closing />
    </>
  );
}
