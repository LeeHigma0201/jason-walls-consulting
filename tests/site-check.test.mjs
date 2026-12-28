import test from "node:test";
import assert from "node:assert/strict";
import { factTypes, grade, headlines, noindex, normalizeUrl, robotsAllows, searchText, sitemapsIn } from "../lib/site-check.ts";
import { isPublicAddress, safeFetch } from "../lib/safe-fetch.ts";

test("normalizeUrl takes plain names and refuses anything that isn't a public site", () => {
  assert.equal(normalizeUrl(" Example-Shop.COM ")?.href, "https://example-shop.com/");
  assert.equal(normalizeUrl("http://a.co/x?y=1#z")?.href, "http://a.co/x?y=1");
  for (const bad of ["", "localhost", "127.0.0.1", "0x7f.1", "2130706433", "http://[::1]/", "ftp://a.com", "file:///etc/passwd", "javascript:alert(1)", "a.com:8080", "http://u:p@a.com", "printer.local", "two words.com", "db.internal", "a.com."])
    assert.equal(normalizeUrl(bad), null, bad);
});

test("private and reserved addresses are not public", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.31.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "255.255.255.255", "::1", "::", "fe80::1", "fc00::1", "::ffff:127.0.0.1", "::ffff:7f00:1", "64:ff9b::7f00:1", "2002:7f00:1::", "2001:db8::1", "nope"])
    assert.equal(isPublicAddress(ip), false, ip);
  for (const ip of ["8.8.8.8", "76.76.21.21", "172.32.0.1", "2606:4700::1111"]) assert.equal(isPublicAddress(ip), true, ip);
});

test("safeFetch refuses private targets before connecting", async () => {
  for (const u of ["http://127.0.0.1/", "http://[::1]/", "http://169.254.169.254/latest/meta-data/", "http://[::ffff:7f00:1]/", "http://localhost/", "http://8.8.8.8:22/", "file:///etc/passwd"])
    await assert.rejects(safeFetch(new URL(u), { ms: 2000 }), /not public/, u);
});

test("robots rules", () => {
  assert.equal(robotsAllows("", "GPTBot", "/"), true);
  assert.equal(robotsAllows("User-agent: *\nDisallow: /", "GPTBot", "/"), false);
  assert.equal(robotsAllows("User-agent: *\nDisallow:", "GPTBot", "/"), true);
  assert.equal(robotsAllows("User-agent: *\nDisallow: /\n\nUser-agent: GPTBot\nAllow: /", "GPTBot", "/"), true);
  assert.equal(robotsAllows("User-agent: GPTBot\nUser-agent: ClaudeBot\nDisallow: / # no", "ClaudeBot", "/"), false);
  assert.equal(robotsAllows("User-agent: GPTBot\nDisallow: /", "Googlebot", "/"), true);
  assert.equal(robotsAllows("User-agent: *\nDisallow: /\nAllow: /$", "Googlebot", "/"), true);
  assert.equal(robotsAllows("User-agent: *\nDisallow: /*.pdf$", "Googlebot", "/a.pdf"), false);
  assert.equal(robotsAllows("User-agent: *\nDisallow: /*.pdf$", "Googlebot", "/a.pdf.html"), true);
  assert.equal(robotsAllows("User-agent: *\nCrawl-delay: 5\nDisallow: /", "Googlebot", "/"), false);
  assert.deepEqual(sitemapsIn("Sitemap: https://a.com/s.xml\r\nsitemap:https://a.com/t.xml"), ["https://a.com/s.xml", "https://a.com/t.xml"]);
});

test("page reads", () => {
  assert.deepEqual(headlines("<!-- <h1>no</h1> --><script>'<h1>x</h1>'</script><h1 class=a>Real <b>one</b></h1><h1> </h1>"), ["Real one"]);
  assert.deepEqual(headlines('<h1><img src=a alt="Logo name"></h1>'), ["Logo name"]);
  assert.deepEqual(factTypes('<script type="application/ld+json">{"@graph":[{"@type":"Person"},{"@type":["Plumber","Store"]}]}</script><script type="application/ld+json">{bad</script>'), ["Person", "Plumber", "Store"]);
  assert.deepEqual(searchText("<title>A &amp; B</title><meta content='It works' name='Description'>"), { title: "A &amp; B", description: "It works" });
  assert.equal(noindex('<meta name="robots" content="noindex, follow">'), true);
  assert.equal(noindex('<meta name="robots" content="index">'), false);
  assert.equal(noindex("", "noindex"), true);
  assert.equal(noindex("", "otherbot: noindex"), false);
});

const page = (body, extra = {}) => ({ status: 200, type: "text/html", url: "https://a.com/", body, ...extra });
const good = '<title>T</title><meta name="description" content="D"><h1>H</h1><script type="application/ld+json">{"@type":"Plumber"}</script>';
test("grade", () => {
  const ok = grade(page(good), { status: 200, type: "text/plain", url: "", body: "User-agent: *\nAllow: /" }, { status: 200, type: "", url: "", body: "<urlset>" });
  assert.deepEqual(ok.map((i) => i.ok), [true, true, true, true, true, true]);
  const bare = grade(page("<p>hi</p>"), { status: 404, type: "", url: "", body: "" }, null);
  assert.deepEqual(bare.map((i) => i.ok), [true, true, false, false, false, false]);
  const shut = grade(page(good), { status: 200, type: "", url: "", body: "User-agent: GPTBot\nDisallow: /" }, null);
  assert.match(shut[1].note, /blocks GPTBot\./);
  assert.equal(grade(page(good), { status: 503, type: "", url: "", body: "" }, null)[0].ok, false);
});

test("a hostile page can't stall the check", () => {
  const n = 1_500_000, fill = (s) => s.repeat(Math.ceil(n / s.length)).slice(0, n);
  const t = Date.now();
  for (const s of ["<script>", "<meta ", "<h1>", "<h1", "<", "<!--", "<title>", '<a b="', "<meta a=", "a".repeat(99) + "="]) grade(page(fill(s)), { status: 200, type: "", url: "", body: fill("a").slice(0, 500000) }, null);
  grade(page("<h1>x"), { status: 200, type: "", url: "", body: "Disallow:" + " ".repeat(499990) + "x" }, null);
  assert.ok(Date.now() - t < 4000, `took ${Date.now() - t} ms`);
});
