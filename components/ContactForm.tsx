"use client";
import { track } from "@vercel/analytics";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CopyButton } from "@/components/CopyButton";
import { MAILTO_MAX, mailtoHref, parseDraft, restoreMessage, sentEvent } from "@/lib/contact-mail";
import { OFFERS } from "@/lib/offers";
import { SITE } from "@/lib/site";

// Three ways to work, so the page never shows a button that cannot deliver. The server decides `canSend`:
// - "post": a mail service is set up, and the form posts to /api/contact.
// - "email": there is none, but there is a public address. The button opens the visitor's own mail app with the message in it.
// - "x": there is neither, as on a private preview. There is no send button: the visitor copies the message and goes to X.
// What the visitor typed stays in the box until it has really been sent. It is also kept for this browser tab, so a
// reload or a trip to the mail app does not lose it. UTM parameters are sent along so Jason knows where a lead came from.

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref"];
const DRAFT_KEY = "contact-draft";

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
type State = "idle" | "sending" | "sent" | "opened" | "long" | "error";
const SAYS = {
  opened: "Press Send in your mail app. If it didn’t open, copy your message and email it to me.",
  long: "That’s too long for a mail link. Copy your message and email it to me.",
  error: "That didn’t send. Your message is still here.",
};

export function ContactForm({ initialPackage = "", initialSite = "", canSend }: { initialPackage?: string; initialSite?: string; canSend: boolean }) {
  const chosen = OFFERS.find((o) => o.id === initialPackage);
  const start = chosen ? `${chosen.name}: ` : initialSite ? `Fix ${initialSite}: ` : "";
  const mode = canSend ? "post" : SITE.email ? "email" : "x";
  const [state, setState] = useState<State>("idle");
  const [utm] = useState<Record<string, string>>(() => (typeof window === "undefined" ? {} : readUtm()));

  const sentRef = useRef<HTMLHeadingElement>(null);
  const failRef = useRef<HTMLParagraphElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);
  const email = useRef<HTMLInputElement>(null);

  // Until React has hydrated, the submit button is disabled so an early tap cannot fall back to a native submit.
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);

  useEffect(() => {
    let draft = null;
    try { draft = parseDraft(sessionStorage.getItem(DRAFT_KEY)); } catch { /* storage is off: nothing to restore */ }
    if (!draft) return;
    // Anything typed before this ran wins over the stored draft.
    if (message.current && message.current.value === start) message.current.value = restoreMessage(draft, start);
    if (email.current && !email.current.value) email.current.value = draft.email;
  }, [start]);

  // After a real send the form is replaced by a shorter card: bring it into view and move focus there.
  useEffect(() => {
    if (state === "sent") {
      sentRef.current?.scrollIntoView({ block: "start" });
      sentRef.current?.focus();
    }
    if (state === "error" || state === "opened" || state === "long") failRef.current?.focus();
  }, [state]);

  function keepDraft() {
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ start, message: message.current?.value ?? "", email: email.current?.value ?? "" })); } catch { /* the text is still in the box */ }
  }

  const text = () => message.current?.value ?? "";
  function openMail() {
    const href = mailtoHref(SITE.email, `Project: ${chosen?.name ?? "not sure yet"}`, text());
    if (href.length > MAILTO_MAX) { setState("long"); return; }
    window.location.href = href;
    setState("opened");
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (mode === "x") return;
    if (mode === "email") { openMail(); return; }
    const fd = new FormData(e.currentTarget);
    // The trap field is filled by bots, and now and then by a browser's autofill. Nothing is posted, and a person still sees how to reach Jason.
    if (String(fd.get("hp_note") || "")) { setState("error"); return; }
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(fd.get("email") || ""), pkg: chosen?.id ?? "", message: String(fd.get("message") || ""), utm, page: window.location.href }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) { setState("error"); return; }
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* nothing was stored */ }
      setState("sent");
      // Its own try: a counter that fails must never tell someone their sent message did not send.
      try { track("contact_sent", sentEvent(chosen?.id ?? "", utm)); } catch { /* not counted */ }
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

  return (
    <form method="post" onSubmit={onSubmit} onInput={keepDraft} className="write">
      <label htmlFor="message" className="vh">What do you need built?</label>
      <textarea ref={message} id="message" name="message" className="write-big" rows={4} required maxLength={4000} defaultValue={start} placeholder="What do you need built?" />
      {mode === "post" && (
        <>
          <label htmlFor="email" className="write-label">Your email</label>
          <input ref={email} className="dots-field" id="email" name="email" type="email" required autoComplete="email" maxLength={200} />
          <input type="text" name="hp_note" tabIndex={-1} autoComplete="off" style={{ position: "absolute", left: -9999 }} aria-hidden="true" />
        </>
      )}
      {mode === "x" ? (
        <div className="write-ways">
          <CopyButton text={text} label="Copy your message" />
          <a className="dots-link" href={SITE.x} target="_blank" rel="noopener">Find me on X</a>
        </div>
      ) : (
        <button className="dots-btn" type="submit" disabled={!ready || state === "sending"}>
          {mode === "email" ? "Open in your mail app" : state === "sending" ? "Sending" : "Send"}
        </button>
      )}
      {(state === "error" || state === "opened" || state === "long") && (
        <div className="write-fail">
          <p ref={failRef} tabIndex={-1} role={state === "error" ? "alert" : "status"}>
            {SAYS[state]}
          </p>
          <div className="write-ways">
            {state === "error" && SITE.email ? <button type="button" className="copy" onClick={openMail}>Open in your mail app</button> : null}
            {!SITE.email ? <a className="dots-link" href={SITE.x} target="_blank" rel="noopener">Find me on X</a> : null}
            <CopyButton text={text} label="Copy your message" />
          </div>
        </div>
      )}
      <p className="write-note">
        {mode === "post" ? "I read every message myself, and I use your email only to reply."
          : mode === "email" && state === "idle" ? "You press Send in your own mail app. I read every message myself."
          : mode === "email" ? "I read every message myself."
          : "Copy your message, then find me on X."}
      </p>
    </form>
  );
}
