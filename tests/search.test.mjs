import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

test("every page with a route is in the sitemap and llms.txt names each topic page", () => {
  const sitemap = read("app/sitemap.ts");
  const routes = readdirSync(new URL("app/", root), { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== "v" && existsSync(new URL(`app/${d.name}/page.tsx`, root)))
    .map((d) => "/" + d.name);
  for (const r of routes) assert.ok(sitemap.includes(`["${r}",`), `${r} is missing from the sitemap`);
  for (const r of ["/websites", "/ai-paperwork", "/found"]) assert.ok(read("public/llms.txt").includes(`jason-walls.vercel.app${r})`), r);
});

test("the IndexNow key file holds the key the script sends", () => {
  const key = read("scripts/indexnow.mjs").match(/const key = "([0-9a-f]{32})"/)[1];
  assert.equal(read(`public/${key}.txt`), key);
});

test("topic pages type no prices and no banned wording", () => {
  const src = read("lib/topics.ts");
  assert.ok(!/\$\d/.test(src), "prices come from lib/offers.ts");
  assert.ok(!/master electrician|220\.82/i.test(src));
});
