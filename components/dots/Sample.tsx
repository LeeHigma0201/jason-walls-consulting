"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { STARTS, timesheet, type Start } from "@/lib/sample";

// One sample job from the Claude setup package (OFFER.md, package 2: a photo of a timesheet into a spreadsheet).
// One number on the paper can be read two ways. The sheet waits for the owner to pick it before it gives a total.
const noopSubscribe = () => () => {};

export function Sample() {
  const [pick, setPick] = useState<Start | null>(null);
  // A tap before React is running would mark a time without changing the sheet, so the choice opens once it is.
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const { rows, total } = timesheet(pick);
  const tim = rows.find((r) => r.name === "Tim")!;
  return (
    <section className="swap" data-tone="yellow" aria-labelledby="swap-h">
      <div className="swap-in">
        <div className="swap-head">
          <h2 id="swap-h" className="dots-h">Friday’s timesheet, already typed up.</h2>
          <p className="swap-tag">This is a sample with a made-up crew.</p>
        </div>
        <figure>
          <figcaption>You take a photo of this</figcaption>
          <div className="swap-paper">
            <span>Fri, Oak St job</span>
            <span>Dave 7 – 3:30</span>
            <span>Luis 7 – 5</span>
            <span>
              Tim{" "}
              <svg className="swap-digit" viewBox="0 0 20 28" role="img" aria-label="a number that could be a 7 or a 9">
                <g fill="none" stroke="currentColor" strokeLinecap="round">
                  <path d="M4.8 9.6C4.2 7.2 4.4 5.2 6 5c3-.4 6.5.3 9.5-.3C14 12 11.5 18.5 8.5 25" strokeWidth="1.9" />
                  <path d="M4.8 9.6c2 2.2 5.7 1.5 8.6-1" strokeWidth="1.6" opacity="0.4" />
                </g>
              </svg>{" "}
              – 3:30
            </span>
            <span>½ hr lunch, all</span>
          </div>
        </figure>
        <figure>
          <figcaption>The AI gives you this</figcaption>
          <table className="swap-sheet">
            <thead><tr><th scope="col">Oak St, Fri</th><th scope="col">Time</th><th scope="col">Hours</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name}>
                  <th scope="row">{r.name}</th>
                  <td>{r.hours === null ? <mark>{r.time}</mark> : r.time}</td>
                  <td>{r.hours === null ? <mark>Waiting</mark> : r.hours.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><th scope="row" colSpan={2}>Total</th><td>{total === null ? <mark>Waiting</mark> : total.toFixed(1)}</td></tr></tfoot>
          </table>
          <fieldset className="swap-ask" disabled={!ready}>
            <legend>Did Tim start at 7 or 9?</legend>
            <div>
              {(Object.keys(STARTS) as Start[]).map((s) => (
                <label key={s}><input type="radio" name="tim-start" autoComplete="off" value={s} checked={pick === s} onChange={() => setPick(s)} />{s}:00</label>
              ))}
            </div>
          </fieldset>
          <p className="swap-say" role="status">
            {total === null || tim.hours === null ? "No total until you pick." : `Tim worked ${tim.hours} hours. The crew total is ${total} hours.`}
          </p>
          <Link href="/services#business-on-claude" className="dots-link">See the Claude setup</Link>
        </figure>
      </div>
    </section>
  );
}
