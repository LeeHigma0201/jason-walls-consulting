// POST /api/check { url }: the free site check. Reads the home page, robots.txt and the sitemap of a public
// site and grades six things. Nothing is stored, and the address typed in is never logged.
import { grade, normalizeUrl, sitemapsIn, type Fetched } from "@/lib/site-check";
import { safeFetch, SiteError } from "@/lib/safe-fetch";
import { ipOf, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 30;

const limited = rateLimit(12, 10 * 60 * 1000);
const refuse = (status: number, error: string) => Response.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  if (!(req.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) return refuse(415, "Send JSON.");
  if (limited(ipOf(req))) return refuse(429, "That’s a lot of checks. Try again in ten minutes.");
  let typed = "";
  try {
    const text = await req.text();
    if (text.length > 2000) return refuse(413, "That address is too long.");
    typed = String((JSON.parse(text) as { url?: unknown } | null)?.url ?? "");
  } catch { return refuse(400, "Send JSON."); }

  const start = normalizeUrl(typed);
  if (!start) return refuse(400, "Type a website, like yourbusiness.com.");

  try {
    let page;
    try { page = await safeFetch(start); }
    catch (e) {
      // Typed without http or https: an older site may only answer on http.
      if (/^https?:/i.test(typed.trim()) || (e instanceof SiteError && e.message !== "slow")) throw e;
      page = await safeFetch(new URL(start.href.replace(/^https:/, "http:")));
    }
    if (page.status >= 400) return refuse(422, page.status === 403 || page.status === 429 ? "That site turned my check away, so I can’t read it." : `That page answered with an error (${page.status}).`);
    if (!/html/i.test(page.type)) return refuse(422, "That address isn’t a web page.");

    const quiet = (u: URL, maxBytes: number): Promise<Fetched> => safeFetch(u, { maxBytes, ms: 6000 }).catch(() => null);
    const robots = await quiet(new URL("/robots.txt", page.url), 500_000);
    const listed = robots?.status === 200 ? sitemapsIn(robots.body) : [];
    let sitemap: Fetched = null;
    for (const s of [...listed.slice(0, 2), "/sitemap.xml"]) {
      let u: URL;
      try { u = new URL(s, page.url); } catch { continue; }
      sitemap = await quiet(u, 100_000);
      if (sitemap?.status === 200 && /<(urlset|sitemapindex)\b/i.test(sitemap.body)) break;
    }
    const items = grade(page, robots, sitemap);
    return Response.json({ ok: true, host: new URL(page.url).hostname.replace(/^www\./, ""), score: items.filter((i) => i.ok).length, items });
  } catch (e) {
    const why = e instanceof SiteError ? e.message : "";
    return refuse(422, why === "slow" ? "That site took too long to answer." : "I couldn’t open that site. Check the spelling.");
  }
}
