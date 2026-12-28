import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";

// The lib files use the "@/" alias and imports without an extension, which Next resolves and Node doesn't.
const root = new URL("../", import.meta.url);
registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith("@/")) return next(new URL(spec.slice(2) + ".ts", root).href, ctx);
    if (spec.startsWith("./") && ctx.parentURL?.includes("/lib/") && !/\.\w+$/.test(spec)) return next(spec + ".ts", ctx);
    return next(spec, ctx);
  },
});

// Links saved in Vercel before anyone decides to take payments. Set before the import, because they are read once.
for (const id of ["LAUNCH_SITE", "BUSINESS_ON_CLAUDE", "CARE", "DAY"]) process.env[`NEXT_PUBLIC_STRIPE_LINK_${id}`] = "https://buy.stripe.com/test";

const { OFFERS, PRICING_STATUS, PROPOSED_NOTE } = await import("../lib/offers.ts");
const { FAQ } = await import("../lib/faq.ts");
const { payLink, HAS_PAY_LINKS } = await import("../lib/payments.ts");
const llms = readFileSync(new URL("public/llms.txt", root), "utf8");

test("no pay button shows, even with every Stripe link saved", () => {
  for (const o of OFFERS) assert.equal(payLink(o), null, o.id);
  assert.equal(HAS_PAY_LINKS, false);
});

test("llms.txt lists every package at its price", () => {
  const usd = (n) => "$" + n.toLocaleString("en-US");
  for (const o of OFFERS) {
    const line = llms.split("\n").find((l) => l.startsWith(`- ${o.name}: `));
    assert.ok(line, `${o.name} is missing`);
    assert.ok(line.includes(usd(o.priceNum ?? o.priceMin)), line);
  }
});

test("the approval marker is in the text files exactly while prices are proposed", () => {
  const proposed = PRICING_STATUS === "proposed";
  assert.equal(llms.includes(PROPOSED_NOTE), proposed, "public/llms.txt");
  assert.equal(/not yet approved/i.test(llms), proposed, "public/llms.txt");
  assert.equal(FAQ.some((f) => f.a.includes(PROPOSED_NOTE)), proposed, "lib/faq.ts");
});
