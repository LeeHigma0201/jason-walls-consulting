"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LABELS, type CheckId, type CheckItem } from "@/lib/site-check";

type Result = { host: string; score: number; items: CheckItem[] };
const IDS = Object.keys(LABELS) as CheckId[];
const noop = () => () => {};

export function SiteCheck() {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [lit, setLit] = useState(0);
  const [error, setError] = useState("");
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  async function run(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const url = String(new FormData(e.currentTarget).get("url") || "");
    (document.activeElement as HTMLElement | null)?.blur(); // put the phone keyboard away so the circles show
    timers.current.forEach((t) => window.clearTimeout(t));
    setState("busy"); setResult(null); setLit(0); setError("");
    try {
      const res = await fetch("/api/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) { setError(data.error || "The check didn’t run. Try again in a minute."); setState("error"); return; }
      setResult(data);
      timers.current = IDS.map((_, i) => window.setTimeout(() => { setLit(i + 1); if (i === IDS.length - 1) setState("done"); }, (i + 1) * 240));
    } catch { setError("The check didn’t run. Check your connection."); setState("error"); }
  }

  const misses = result?.items.filter((i) => !i.ok) ?? [];
  return (
    <div className="chk">
      <h1 className="dots-h dots-h-lg">Can AI see your site?</h1>
      <form onSubmit={run} method="post">
        <label htmlFor="url" className="vh">Your website</label>
        <input id="url" name="url" className="dots-field" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} required maxLength={300} placeholder="yourbusiness.com" />
        <button className="dots-btn" type="submit" disabled={!ready || state === "busy"}>{state === "busy" ? "Checking" : "Check it"}</button>
      </form>
      <ul className={`chk-lamps${state === "busy" && !result ? " busy" : ""}`} aria-label="Six things I check">
        {IDS.map((id, i) => {
          const on = result && lit > i ? result.items.find((x) => x.id === id) : undefined;
          return (
            <li key={id} style={{ ["--i" as string]: i }}>
              <span className={`lamp${on ? (on.ok ? " yes" : " no") : ""}`} aria-hidden="true">
                <svg viewBox="0 0 46 46"><path d={on && !on.ok ? "M11 11l24 24M35 11L11 35" : "M8 24l11 11L39 12"} fill="none" stroke="currentColor" strokeWidth="7" /></svg>
              </span>
              {LABELS[id]}{on ? <span className="vh">{on.ok ? ": yes" : ": missing"}</span> : null}
            </li>
          );
        })}
      </ul>
      <div className="chk-out" role="status">
        {state === "idle" && <p>Six things. A few seconds. No email.</p>}
        {state === "error" && <p><b>{error}</b></p>}
        {state === "done" && result && (
          <>
            <p className="dots-h3">{result.score} of {IDS.length} for {result.host}</p>
            {misses.length ? <ul>{misses.map((m) => <li key={m.id}><b>{m.label}.</b> {m.note}</li>)}</ul> : <p>The basics are there. Getting quoted takes good pages on top of that.</p>}
            <Link className="dots-btn" href={`/contact?site=${encodeURIComponent(result.host)}`}>{misses.length ? "Fix mine" : "Tell me the job"}</Link>
          </>
        )}
      </div>
    </div>
  );
}
