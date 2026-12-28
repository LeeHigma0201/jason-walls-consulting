"use client";
import { useEffect, useState } from "react";

const SAYS = { copied: "Copied", empty: "Write your message first", failed: "Couldn’t copy. Select it instead" };

// Copies text and says what happened, then goes back to its label, so "Copied" never sits beside text that has changed since.
export function CopyButton({ text, label }: { text: string | (() => string); label: string }) {
  const [state, setState] = useState<"idle" | keyof typeof SAYS>("idle");
  useEffect(() => {
    if (state === "idle") return;
    const t = window.setTimeout(() => setState("idle"), 3000);
    return () => window.clearTimeout(t);
  }, [state]);
  async function copy() {
    const value = typeof text === "string" ? text : text();
    if (!value.trim()) { setState("empty"); return; }
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch { setState("failed"); }
  }
  return (
    <button type="button" className="copy" onClick={copy}>
      <span aria-live="polite">{state === "idle" ? label : SAYS[state]}</span>
    </button>
  );
}
