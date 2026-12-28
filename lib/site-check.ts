// The free site check: six yes/no reads of a home page. Pure functions, no network, so tests can run them.
// It only reports what the page and its public files say. It can't see a firewall that blocks real crawlers.

export type CheckId = "google" | "ai" | "map" | "headline" | "facts" | "preview";
export type CheckItem = { id: CheckId; label: string; ok: boolean; note: string };
export type Fetched = { status: number; type: string; body: string; url: string; robotsHeader?: string } | null;

export const LABELS: Record<CheckId, string> = {
  google: "Google in", ai: "AI in", map: "Page map", headline: "Headline", facts: "Fact tags", preview: "Search text",
};
export const AI_BOTS = ["GPTBot", "OAI-SearchBot", "PerplexityBot", "ClaudeBot"] as const;

// "example.com", "http://example.com/x" and " Example.COM " all become an https or http URL, or null.
export function normalizeUrl(input: string): URL | null {
  const raw = input.trim();
  if (!raw || raw.length > 300 || /\s/.test(raw)) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https?:\/\//i.test(raw) && !/^[^/:]+\.[^/:]+:\d+(\/|$)/.test(raw)) return null;
  let u: URL;
  try { u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`); } catch { return null; }
  if (u.username || u.password || u.port) return null;
  if (!u.hostname.includes(".") || u.hostname.endsWith(".") || /^[\d.]+$/.test(u.hostname) || u.hostname.startsWith("[")) return null;
  if (/\.(local|localhost|internal|home|lan|test|invalid|example|onion|arpa)$/i.test(u.hostname)) return null;
  u.hash = "";
  return u;
}

const lines = (text: string) => text.split(/\r\n|\r|\n/).map((l) => l.slice(0, 2000));

// RFC 9309: the most specific matching group applies; in it the longest matching rule wins, and allow wins ties.
export function robotsAllows(robots: string, bot: string, path: string): boolean {
  const groups: { agents: string[]; rules: { allow: boolean; path: string }[] }[] = [];
  let open = false;
  for (const line of lines(robots)) {
    const m = /^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i.exec(line.replace(/#.*$/, ""));
    if (!m) continue;
    const key = m[1].toLowerCase(), value = m[2];
    if (key === "user-agent") {
      if (!open) groups.push({ agents: [], rules: [] });
      groups[groups.length - 1].agents.push(value.toLowerCase());
      open = true;
    } else if (key === "allow" || key === "disallow") {
      open = false;
      if (groups.length && value) groups[groups.length - 1].rules.push({ allow: key === "allow", path: value });
    }
  }
  const name = bot.toLowerCase();
  const own = groups.filter((g) => g.agents.includes(name));
  const rules = (own.length ? own : groups.filter((g) => g.agents.includes("*"))).flatMap((g) => g.rules);
  let best = { allow: true, length: -1 };
  for (const r of rules) {
    if (!pathMatches(r.path, path)) continue;
    if (r.path.length > best.length || (r.path.length === best.length && r.allow)) best = { allow: r.allow, length: r.path.length };
  }
  return best.allow;
}

// "*" and a closing "$" without building a regular expression from someone else's file.
function pathMatches(rule: string, path: string): boolean {
  const end = rule.endsWith("$");
  const parts = (end ? rule.slice(0, -1) : rule).split("*");
  if (!path.startsWith(parts[0])) return false;
  let at = parts[0].length;
  for (let i = 1; i < parts.length; i++) {
    if (end && i === parts.length - 1) return path.length - parts[i].length >= at && path.endsWith(parts[i]);
    const next = path.indexOf(parts[i], at);
    if (next < 0) return false;
    at = next + parts[i].length;
  }
  return !end || at === path.length;
}

// One pass over the page. No regular expression ever runs across the whole file, so a hostile page can't stall it.
type Tag = { name: string; close: boolean; raw: string; start: number; end: number };
type Parsed = { tags: Tag[]; html: string };
const RAW_TEXT = new Set(["script", "style", "template", "noscript", "svg", "textarea"]);

function parse(html: string): Parsed {
  const tags: Tag[] = [], lower = html.toLowerCase();
  let at = 0;
  while (tags.length < 60_000) {
    const start = html.indexOf("<", at);
    if (start < 0) break;
    if (html.startsWith("<!--", start)) { const e = html.indexOf("-->", start + 4); if (e < 0) break; at = e + 3; continue; }
    const m = /^<(\/?)([a-z][a-z0-9-]{0,30})/i.exec(html.slice(start, start + 40));
    if (!m) { at = start + 1; continue; }
    let end = start + m[0].length, quote = "";
    for (; end < html.length; end++) {
      const ch = html[end];
      if (quote) { if (ch === quote) quote = ""; } else if (ch === ">") break; else if (ch === '"' || ch === "'") quote = ch;
    }
    if (end >= html.length) break;
    const name = m[2].toLowerCase(), close = m[1] === "/";
    tags.push({ name, close, raw: html.slice(start, Math.min(end + 1, start + 4000)), start, end: end + 1 });
    at = end + 1;
    if (!close && RAW_TEXT.has(name)) {
      const e = lower.indexOf(`</${name}`, at);
      if (e < 0) break;
      at = e;
    }
  }
  return { tags, html };
}

// The inside of each <name>…</name>, up to `limit` characters.
function inner({ tags, html }: Parsed, name: string, limit: number): { raw: string; body: string }[] {
  const out: { raw: string; body: string }[] = [];
  for (let i = 0; i < tags.length; i++) {
    if (tags[i].name !== name || tags[i].close) continue;
    let j = i + 1;
    while (j < tags.length && tags[j].name !== name) j++;
    if (j < tags.length && tags[j].close) out.push({ raw: tags[i].raw, body: html.slice(tags[i].end, Math.min(tags[j].start, tags[i].end + limit)) });
    i = j - 1;
  }
  return out;
}

const words = (html: string) => html.slice(0, 5000).replace(/<[^<>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();
function attrs(tag: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of tag.slice(0, 4000).matchAll(/(?<![a-z:-])([a-z:-]{1,40})\s{0,5}=\s{0,5}(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  return out;
}
const metas = (p: Parsed) => p.tags.filter((t) => t.name === "meta").slice(0, 300).map((t) => attrs(t.raw));

export function noindex(html: string, header = ""): boolean {
  const blocks = (v: string) => /\b(noindex|none)\b/i.test(v);
  // An X-Robots-Tag that names another crawler ("otherbot: noindex") doesn't apply to Google.
  let who = "";
  for (const part of header.slice(0, 2000).split(",")) {
    const m = /^\s*([\w-]+)\s*:(.*)$/.exec(part);
    if (m && m[1].toLowerCase() !== "unavailable_after") who = m[1].toLowerCase();
    if ((!who || who === "googlebot") && blocks(m ? m[2] : part)) return true;
  }
  return metas(parse(html)).some((m) => ["robots", "googlebot"].includes((m.name ?? "").toLowerCase()) && blocks(m.content ?? ""));
}

export function headlines(html: string): string[] {
  return inner(parse(html), "h1", 5000)
    .map(({ body }) => words(body) || parse(body).tags.filter((t) => t.name === "img").map((t) => attrs(t.raw).alt ?? "").join(" ").trim())
    .filter(Boolean);
}

export function factTypes(html: string): string[] {
  const found = new Set<string>();
  const walk = (v: unknown, depth: number) => {
    if (!v || typeof v !== "object" || depth > 6) return;
    if (Array.isArray(v)) { v.slice(0, 200).forEach((x) => walk(x, depth + 1)); return; }
    const o = v as Record<string, unknown>;
    for (const t of Array.isArray(o["@type"]) ? o["@type"] : [o["@type"]]) if (typeof t === "string") found.add(t.slice(0, 60));
    if (o["@graph"]) walk(o["@graph"], depth + 1);
  };
  for (const { raw, body } of inner(parse(html), "script", 1_000_000)) {
    if (!/^application\/ld\+json/i.test(attrs(raw).type ?? "")) continue;
    try { walk(JSON.parse(body), 0); } catch { /* broken JSON-LD counts as missing */ }
  }
  return [...found];
}

export function searchText(html: string): { title: string; description: string } {
  const p = parse(html);
  return {
    title: words(inner(p, "title", 1000)[0]?.body ?? ""),
    description: (metas(p).find((m) => (m.name ?? "").toLowerCase() === "description")?.content ?? "").trim(),
  };
}

export const sitemapsIn = (robots: string): string[] =>
  lines(robots).map((l) => /^\s*sitemap\s*:\s*(\S+)/i.exec(l)?.[1]).filter((x): x is string => Boolean(x));

const isSitemap = (f: Fetched) => Boolean(f && f.status === 200 && /<(urlset|sitemapindex)\b/i.test(f.body));

export function grade(page: NonNullable<Fetched>, robots: Fetched, sitemap: Fetched): CheckItem[] {
  // A missing robots.txt (4xx) allows everything. A server error blocks Google until it clears.
  const file = robots && robots.status === 200 && !/^\s*</.test(robots.body) ? robots.body : "";
  const down = !robots || robots.status >= 500;
  const u = new URL(page.url), path = u.pathname + u.search;
  const blockedAi = AI_BOTS.filter((b) => !robotsAllows(file, b, path));
  const hidden = noindex(page.body, page.robotsHeader), googleOk = robotsAllows(file, "Googlebot", path);
  const h = headlines(page.body), facts = factTypes(page.body), text = searchText(page.body), map = isSitemap(sitemap);
  const item = (id: CheckId, ok: boolean, yes: string, no: string): CheckItem => ({ id, label: LABELS[id], ok, note: ok ? yes : no });
  return [
    item("google", !down && googleOk && !hidden, "Google is allowed to list this page.",
      down ? "Your robots.txt didn’t load, so Google may stay away." : hidden ? "This page tells Google not to list it." : "Your robots.txt blocks Google."),
    item("ai", !down && blockedAi.length === 0, "ChatGPT, Perplexity and Claude are allowed to read it.",
      down ? "Your robots.txt didn’t load, so AI may stay away." : `Your robots.txt blocks ${blockedAi.join(", ")}.`),
    item("map", map, "Your sitemap lists your pages.", "I found no sitemap, the file that lists your pages."),
    item("headline", h.length === 1, "One main headline says what the page is.", h.length ? `There are ${h.length} main headlines. One is clearer.` : "There is no main headline in the page’s code."),
    item("facts", facts.length > 0, `Facts are labeled for machines: ${facts.slice(0, 3).join(", ")}.`, "No facts are labeled for machines, like your name, area and prices."),
    item("preview", Boolean(text.title && text.description), "Your title and description are written.",
      !text.title && !text.description ? "There is no title or description for search results." : text.title ? "There is no description for search results." : "There is no title for search results."),
  ];
}
