import assert from "node:assert/strict";
import { test } from "node:test";
import { mailTransport, mailtoHref, parseDraft, restoreMessage, sentEvent } from "../lib/contact-mail.ts";

test("no mail service means the form cannot send", () => {
  assert.equal(mailTransport({}, "me@example.test"), null);
  assert.equal(mailTransport({ GMAIL_USER: "g@example.test" }, "me@example.test"), null);
  assert.equal(mailTransport({ RESEND_API_KEY: "test" }, ""), null, "a key with nobody to deliver to");
});

test("Gmail comes first, then Resend, and CONTACT_TO wins as the address", () => {
  const gmail = { GMAIL_USER: "g@example.test", GMAIL_APP_PASSWORD: "test" };
  assert.deepEqual(mailTransport({ ...gmail, RESEND_API_KEY: "test" }, "me@example.test"), { kind: "gmail", to: "g@example.test" });
  assert.deepEqual(mailTransport({ RESEND_API_KEY: "test" }, "me@example.test"), { kind: "resend", to: "me@example.test" });
  assert.deepEqual(mailTransport({ RESEND_API_KEY: "test", CONTACT_TO: "c@example.test" }, "me@example.test"), { kind: "resend", to: "c@example.test" });
});

test("the mail link keeps every character and line break", () => {
  const msg = "Quotes & invoices?\n50% done #2\r\nCafé";
  const url = new URL(mailtoHref("me@example.test", "Project: A&B", msg));
  assert.equal(url.pathname, "me@example.test");
  assert.equal(url.searchParams.get("subject"), "Project: A&B");
  assert.equal(url.searchParams.get("body"), "Quotes & invoices?\r\n50% done #2\r\nCafé");
});

test("a draft follows the visitor to another package without losing words", () => {
  const draft = { start: "Launch Site: ", message: "Launch Site: five pages", email: "" };
  assert.equal(restoreMessage(draft, "Care Plan: "), "Care Plan: five pages");
  assert.equal(restoreMessage(draft, ""), "five pages");
  assert.equal(restoreMessage({ ...draft, message: "Launch Site:five pages" }, "Launch Site: "), "Launch Site:five pages", "same page: exactly as typed");
  assert.equal(restoreMessage({ start: "", message: "typed", email: "" }, "Care Plan: "), "Care Plan: typed");
});

test("broken stored drafts are ignored", () => {
  for (const raw of [null, "", "{", "null", "{\"message\":3}"]) assert.equal(parseDraft(raw), null);
  assert.deepEqual(parseDraft('{"message":"hi"}'), { start: "", message: "hi", email: "" });
});

test("a sent form is counted with its source and nothing the visitor typed", () => {
  assert.deepEqual(sentEvent("launch-site", { utm_source: "linkedin", utm_campaign: "week_dec28", utm_content: "video", email: "me@example.test" }),
    { package: "launch-site", source: "linkedin", campaign: "week_dec28", content: "video" });
  assert.deepEqual(sentEvent("", {}), { package: "none", source: "none", campaign: "none", content: "none" });
  assert.deepEqual(sentEvent("", null), sentEvent("", {}), "broken stored tags still count");
  assert.equal(sentEvent("", { ref: "x" }).source, "x");
  assert.equal(sentEvent("", { utm_source: "a".repeat(500) }).source.length, 80);
});
