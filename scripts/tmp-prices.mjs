import { chromium } from "playwright";
const [mode, port] = process.argv.slice(2), base = `http://localhost:${port}`;
const LABEL = /awaiting approval|not yet approved|\bproposed\b/i, PAY = /buy\.stripe\.com|Pay \$|Subscribe ·|Pay by card/;
const paths = ["/", "/check", "/services", "/work", "/about", "/process", "/faq", "/contact", "/v/a", "/v/b", "/v/c", "/llms.txt", "/sitemap.xml", "/api/agent/v1/catalog", "/api/agent/v1/openapi.json"];
let label = [], pay = [], bad = [];
for (const p of paths) {
  const r = await fetch(base + p), t = (await r.text()).replaceAll(`"proposed":false`, "");
  if (r.status !== 200) bad.push(`${p} ${r.status}`);
  if (LABEL.test(t)) label.push(`${p}: ${[...t.matchAll(new RegExp(LABEL, "gi"))].length}`);
  if (PAY.test(t)) pay.push(p);
}
const b = await chromium.launch(), errs = [];
const page = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
page.on("pageerror", (e) => errs.push(String(e)));
await page.route(/vercel|_vercel/, (r) => r.abort());
await page.goto(base + "/services", { waitUntil: "load" }); await page.waitForTimeout(800);
const prices = [];
for (const d of await page.locator(".pdot").all()) { await d.tap(); prices.push((await d.getAttribute("aria-label")) + " => " + (await page.locator(".pdots-detail > div:not([hidden])").innerText()).replace(/\n+/g, " | ").slice(0, 90)); }
await page.screenshot({ path: `${mode}-prices-top.jpg`, type: "jpeg", quality: 80 });
for (const s of await page.locator("details.pack > summary").all()) await s.tap();
const buttons = await page.locator('a[href*="buy.stripe.com"]').count(), opened = await page.locator("details.pack[open]").count();
await page.locator("#business-on-claude").scrollIntoViewIfNeeded();
await page.screenshot({ path: `${mode}-prices-full.jpg`, type: "jpeg", quality: 60, fullPage: true });
const wide = await page.evaluate(() => document.documentElement.scrollWidth);
const seen = LABEL.test(await page.locator("body").innerText());
const meta = await page.locator('meta[name="description"]').getAttribute("content");
await page.goto(base + "/faq", { waitUntil: "load" }); await page.waitForTimeout(800);
const q = page.locator("details", { hasText: "What happens after launch?" }).last();
if (await q.count()) { await q.locator("summary").tap(); await q.scrollIntoViewIfNeeded(); }
const faq = (await q.count()) ? (await q.innerText()).replace(/\n+/g, " | ") : "no details element";
await page.screenshot({ path: `${mode}-faq.jpg`, type: "jpeg", quality: 80 });
await page.locator("footer").scrollIntoViewIfNeeded(); await page.screenshot({ path: `${mode}-footer.jpg`, type: "jpeg", quality: 80 });
console.log(JSON.stringify({ mode, label, pay, bad, errs, opened, buttons, seen, wide, meta, prices, faq }, null, 1));
await b.close();
const ok = mode === "after" ? !label.length && !pay.length && !buttons && !seen && !bad.length && !errs.length && opened === 6 && wide === 390
  : mode === "before" ? label.length > 0 && seen : buttons === 3 && !label.length;
console.log(ok ? "PASS" : "FAIL"); process.exit(ok ? 0 : 1);
