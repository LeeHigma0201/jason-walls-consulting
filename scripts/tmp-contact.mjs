import { chromium } from "playwright";
const [mode, port] = process.argv.slice(2), base = `http://localhost:${port}`;
const real = await (await fetch("https://jason-walls.vercel.app/_vercel/insights/script.js")).text();
const b = await chromium.launch(), out = {};
const SECRET = "Fix my quotes please", MAIL = "visitor@example.test";
// kind: ok = mail accepted, fail = mail refused, boom = the counter itself throws
for (const kind of ["ok", "fail", "boom", "twice"]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148" });
  const page = await ctx.newPage(), errs = [], views = [], events = [], posts = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  // Vercel's script ignores automated browsers, so look like a person to it.
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
  await page.route("**/_vercel/insights/**", (r) => {
    const u = r.request().url();
    if (u.endsWith("script.js")) return r.fulfill({ contentType: "application/javascript", body: real });
    (u.endsWith("/event") ? events : views).push(r.request().postDataJSON()); return r.fulfill({ body: "ok" });
  });
  await page.route("**/api/contact", async (r) => { posts.push(1); if (kind === "twice") await new Promise((f) => setTimeout(f, 600)); return r.fulfill({ status: kind === "fail" ? 502 : 200, json: { ok: kind !== "fail" } }); });
  await page.goto(base + "/?utm_source=linkedin&utm_campaign=week_dec28&utm_content=video", { waitUntil: "load" });
  // Let the counter report the first page before leaving it; a missing report still fails views === 2 below.
  for (let i = 0; i < 50 && views.length < 1; i++) await page.waitForTimeout(100);
  await page.goto(base + "/contact?package=launch-site", { waitUntil: "load" }); await page.waitForTimeout(1000);
  if (kind === "boom") await page.evaluate(() => { window.va = () => { throw new Error("counter broke"); }; });
  await page.fill("#message", SECRET); await page.fill("#email", MAIL);
  await page.locator("form.write button[type=submit]").tap();
  // An impatient second tap while the first send is still on its way.
  if (kind === "twice") await page.locator("form.write button[type=submit]").tap({ force: true, timeout: 400 }).catch(() => {});
  await page.waitForTimeout(1500);
  const body = await page.locator("main").innerText();
  out[kind] = { posts: posts.length, views: views.length, events, leaked: JSON.stringify([views, events]).includes(SECRET) || JSON.stringify([views, events]).includes(MAIL), gotIt: body.includes("Got it."), said: body.includes("That didn’t send"), errs };
  await ctx.close();
}
await b.close();
console.log(JSON.stringify(out, null, 1));
const { ok, fail, boom, twice } = out, n = mode === "after" ? 1 : 0;
const pass = ok.gotIt && ok.posts === 1 && [ok, fail, boom, twice].every((k) => k.views === 2) && ok.events.length === n && !ok.leaked && !ok.errs.length
  && (!n || (ok.events[0].en === "contact_sent" && ok.events[0].ed.source === "linkedin" && ok.events[0].ed.campaign === "week_dec28" && ok.events[0].ed.package === "launch-site"))
  && fail.said && !fail.gotIt && fail.events.length === 0 && boom.gotIt && !boom.said
  && twice.gotIt && twice.posts === 1 && twice.events.length === n;
console.log(pass ? "PASS" : "FAIL"); process.exit(pass ? 0 : 1);
