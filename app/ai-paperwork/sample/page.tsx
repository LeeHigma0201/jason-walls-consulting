import type { Metadata } from "next";
import Link from "next/link";
import { JobHours } from "@/components/JobHours";
import { CUSTOMER, NOTES, OFFICE, type Group } from "@/lib/job-sample";
import { JsonLd, breadcrumb } from "@/lib/schema";
import { topic } from "@/lib/topics";
import "./job.css";

export const metadata: Metadata = {
  title: "Sample: crew texts to a job sheet",
  description: "A made-up crew’s eight texts turned into a customer job summary and an office list. Tap any line to see the text it came from.",
  alternates: { canonical: "/ai-paperwork/sample" },
};

const t = topic("/ai-paperwork");

// Server component: the texts and both sheets are in the first HTML, and the folded lines open without script.
const Groups = ({ groups }: { groups: Group[] }) =>
  groups.map((g) => (
    <div key={g.h}>
      <h3>{g.h}</h3>
      <ul>
        {g.lines.map((l) => (
          <li key={l.text}>
            <details>
              <summary>{l.text}</summary>
              <div className="smp-src">
                <b>From the text</b>
                {l.from.map((n) => <q key={n}>{NOTES[n - 1]}</q>)}
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  ));

export default function Page() {
  return (
    <>
      <JsonLd data={[breadcrumb([{ name: "Home", path: "/" }, { name: t.nav, path: t.path }, { name: "Sample", path: "/ai-paperwork/sample" }])]} />
      <section className="smp" data-ground="mint">
        <div className="smp-in">
          <p className="smp-tag">Sample. Company, crew, customer and job are made up.</p>
          <h1 className="dots-h dots-h-lg">Crew texts in. Job sheet out.</h1>
          <p className="dots-lead">Eight texts from the truck become a summary for the customer and a to-do list for the office.</p>
        </div>
      </section>
      <section className="smp smp-texts">
        <div className="smp-in">
          <h2 className="dots-h">What Mike texted</h2>
          <ol>{NOTES.map((n) => <li key={n}>{n}</li>)}</ol>
        </div>
      </section>
      <section className="smp" data-tone="yellow">
        <div className="smp-in">
          <h2 className="dots-h">For the customer</h2>
          <p>Tap a line to see the text it came from.</p>
          <div className="smp-sheet">
            <p className="smp-head"><strong>Example Electric Co.</strong>Job summary for the Parkers<br />12 Example Lane</p>
            <Groups groups={CUSTOMER} />
          </div>
        </div>
      </section>
      <section className="smp" data-tone="blue">
        <div className="smp-in">
          <h2 className="dots-h">For the office</h2>
          <div className="smp-sheet">
            <Groups groups={OFFICE} />
            <JobHours />
          </div>
        </div>
      </section>
      <section className="smp" data-tone="mint">
        <div className="smp-in">
          <h2 className="dots-h">Your notes, your layout.</h2>
          <p>Send me the way your crew really writes. I set up the part that turns it into paperwork, and you read it before it goes anywhere.</p>
          <div className="dots-row">
            <Link href={`/contact?package=${t.service.offerId}`} className="dots-btn">Tell me the job</Link>
            <Link href="/ai-paperwork" className="dots-link">See the setup</Link>
          </div>
          <p className="smp-small">Claude wrote this sample’s finished copy from the eight texts above.</p>
        </div>
      </section>
    </>
  );
}
