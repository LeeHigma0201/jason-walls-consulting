"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { OFFERS } from "@/lib/offers";
import { SITE } from "@/lib/site";

// Posts to /api/contact. If no email provider is configured there, the API answers with
// `fallback: "mailto"` and the form opens the visitor’s mail app with everything filled in.
// UTM parameters are captured on first visit and sent along, so Jason knows where a lead came from.

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref"];

function readUtm(): Record<string, string> {
  try {
    const stored = localStorage.getItem("utm");
    const q = new URLSearchParams(window.location.search);
    const fresh: Record<string, string> = {};
    UTM_KEYS.forEach((k) => { const v = q.get(k); if (v) fresh[k] = v; });
    if (Object.keys(fresh).length) { localStorage.setItem("utm", JSON.stringify(fresh)); return fresh; }
    return stored ? JSON.parse(stored) : {};
  } catch { return {}; }
}

const noopSubscribe = () => () => {};

export function ContactForm({ initialPackage = "", initialSite = "" }: { initialPackage?: string; initialSite?: string }) {
  const chosen = OFFERS.find((o) => o.id === initialPackage);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "mailto" | "error">("idle");
  const [utm] = useState<Record<string, string>>(() => (typeof window === "undefined" ? {} : readUtm()));

  const sentRef = useRef<HTMLHeadingElement>(null);

  // Until React has hydrated, the submit button is disabled so an early tap cannot fall back to a native submit.
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);

  // After a real send the form is replaced by a shorter card: bring it into view and move focus there.
  useEffect(() => {
    if (state !== "sent") return;
    sentRef.current?.scrollIntoView({ block: "start" });
    sentRef.current?.focus();
  }, [state]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    if ((fd.get("hp_note") as string)?.length) { setState("sent"); return; } // honeypot: a bot or an autofill gets the normal card, no API call
    const payload = {
      email: String(fd.get("email") || ""),
      pkg: chosen?.id ?? "",
      message: String(fd.get("message") || ""),
      utm,
      page: typeof window !== "undefined" ? window.location.href : "",
    };
    setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) { setState("sent"); form.reset(); return; }
      if (data.fallback === "mailto" && SITE.email) {
        const body = `Email: ${payload.email}\nPackage: ${payload.pkg}\n\n${payload.message}\n\nFrom: ${payload.page}\n${Object.entries(utm).map(([k, v]) => `${k}=${v}`).join(" ")}`;
        window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`Project: ${payload.pkg || "not sure yet"}`)}&body=${encodeURIComponent(body)}`;
        setState("mailto");
        return;
      }
      setState("error");
    } catch { setState("error"); }
  }

  if (state === "sent") {
    return (
      <div role="status" style={{ scrollMarginTop: 96 }}>
        <h2 ref={sentRef} tabIndex={-1} className="dots-h dots-h-xl" style={{ outline: "none" }}>Got it.</h2>
        <p className="dots-lead">Next is a free 20-minute call. Then I send a written scope with a fixed price, and nothing starts until you agree to it.</p>
      </div>
    );
  }

  const start = chosen ? `${chosen.name}: ` : initialSite ? `Fix ${initialSite}: ` : "";
  return (
    <form method="post" onSubmit={onSubmit} className="write">
      <label htmlFor="message" className="vh">What do you need built?</label>
      <textarea id="message" name="message" className="write-big" rows={4} required maxLength={4000} defaultValue={start} placeholder="What do you need built?" />
      <label htmlFor="email" className="write-label">Your email</label>
      <input className="dots-field" id="email" name="email" type="email" required autoComplete="email" maxLength={200} />
      <input type="text" name="hp_note" tabIndex={-1} autoComplete="off" style={{ position: "absolute", left: -9999 }} aria-hidden="true" />
      <button className="dots-btn" type="submit" disabled={!ready || state === "sending"} aria-describedby="form-status">
        {state === "sending" ? "Sending" : "Send"}
      </button>
      <div id="form-status" role="status" aria-live="polite">
        {state === "mailto" && <p style={{ margin: 0 }}>Your mail app should have opened with your message in it. If it did not, write to {SITE.email} and tell me what you wrote here.</p>}
        {state === "error" && (
          <p style={{ margin: 0, fontWeight: 600 }}>
            That didn’t send. {SITE.email ? `Email me directly at ${SITE.email}.` : <>Message me on <a className="dots-link" href={SITE.x} rel="noopener">X</a> and I will reply from there.</>}
          </p>
        )}
      </div>
      <p className="write-note">I read every message myself, and I use your email only to reply.</p>
    </form>
  );
}
