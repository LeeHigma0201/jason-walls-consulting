"use client";
import { useState, useSyncExternalStore } from "react";
import { LEFT, onSite, type Left } from "@/lib/job-sample";

const noopSubscribe = () => () => {};

export function JobHours() {
  const [pick, setPick] = useState<Left | null>(null);
  // A tap before React is running would mark a time without showing hours, so the choice opens once it is.
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const hours = onSite(pick);
  return (
    <fieldset className="smp-ask" disabled={!ready}>
      <legend>When did Mike leave?</legend>
      <p>He wrote “11 something”, so the hours wait for you.</p>
      <div>
        {LEFT.map((t) => (
          <label key={t}><input type="radio" name="left" autoComplete="off" value={t} checked={pick === t} onChange={() => setPick(t)} />{t}</label>
        ))}
      </div>
      <p className="smp-say" role="status">{hours === null ? "No hours until you pick." : `8:15 to ${pick}, no lunch: ${hours} hours on site.`}</p>
    </fieldset>
  );
}
