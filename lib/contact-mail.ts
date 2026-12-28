// Contact helpers shared by the page, the form and the API route. Pure functions, so tests/contact.test.mjs can run them.

type Env = Record<string, string | undefined>;
export type Transport = { kind: "gmail" | "resend"; to: string };

// Which mail service can deliver, and to whom. Null means the form cannot send, so the page offers email instead.
export function mailTransport(env: Env, publicEmail: string): Transport | null {
  const kind = env.GMAIL_USER && env.GMAIL_APP_PASSWORD ? "gmail" : env.RESEND_API_KEY ? "resend" : null;
  const to = env.CONTACT_TO || env.GMAIL_USER || publicEmail;
  return kind && to ? { kind, to } : null;
}

// The visitor's message as a ready email. Line breaks are CRLF, as RFC 6068 asks.
export function mailtoHref(to: string, subject: string, message: string): string {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.replace(/\r?\n/g, "\r\n"))}`;
}

// Windows can drop a mail link longer than about 2,000 characters, so past this the page asks the visitor to copy instead.
export const MAILTO_MAX = 2000;

// `start` is the text the page put in the box ("Launch Site: "), so a draft can move to a page with another start.
export type Draft = { start: string; message: string; email: string };

export function restoreMessage(draft: Draft, start: string): string {
  if (draft.start === start) return draft.message;
  const typed = draft.start && draft.message.startsWith(draft.start) ? draft.message.slice(draft.start.length) : draft.message;
  return start + typed;
}

export function parseDraft(raw: string | null): Draft | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<Draft> | null;
    if (!d || typeof d.message !== "string") return null;
    return { start: typeof d.start === "string" ? d.start : "", message: d.message, email: typeof d.email === "string" ? d.email : "" };
  } catch { return null; }
}

// What the visit counter gets after a real send: the package and the link tags, never what the visitor typed.
// The tags go on the event because Vercel shows them for page views only with a paid add-on.
export function sentEvent(pkg: string, utm: Record<string, unknown> | null): Record<string, string> {
  const tag = (k: string) => String(utm?.[k] ?? "").slice(0, 80);
  return { package: pkg || "none", source: tag("utm_source") || tag("ref") || "none", campaign: tag("utm_campaign") || "none", content: tag("utm_content") || "none" };
}
