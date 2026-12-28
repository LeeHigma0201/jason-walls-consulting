"use client";
import Link from "next/link";
import { useState } from "react";

export type Step = { name: string; short: string; link?: { href: string; label: string } };

// Tap a number: every circle up to it fills, and that step's text shows. All the text is in the page.
export function Steps({ steps }: { steps: Step[] }) {
  const [at, setAt] = useState(0);
  return (
    <>
      <div className="steps" role="group" aria-label="Pick a step">
        {steps.map((s, i) => (
          <button key={s.name} type="button" className={i <= at ? "on" : undefined} aria-pressed={i === at} aria-label={`Step ${i + 1}: ${s.name}`} onClick={() => setAt(i)}>{i + 1}</button>
        ))}
      </div>
      <div className="step-out" aria-live="polite">
        {steps.map((s, i) => (
          <div key={s.name} hidden={i !== at}>
            <h2 className="dots-h">{s.name}</h2>
            <p>{s.short}{s.link && <> <Link className="dots-link" href={s.link.href}>{s.link.label}</Link></>}</p>
          </div>
        ))}
      </div>
    </>
  );
}
