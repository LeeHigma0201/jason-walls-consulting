import { lookup as dnsLookup } from "node:dns";
import { BlockList, isIP, type LookupFunction } from "node:net";
import http from "node:http";
import https from "node:https";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";

// Fetches a public web page that a stranger typed in. The address is checked at the moment the socket
// connects, so a name that resolves to a private address, now or after a redirect, is never reached.

const blocked = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) blocked.addSubnet(net, bits, "ipv4");
// IPv6: only global unicast (2000::/3) is public, less the ranges in it that wrap an IPv4 address or are reserved.
const global6 = new BlockList();
global6.addSubnet("2000::", 3, "ipv6");
for (const [net, bits] of [["2001::", 23], ["2001:db8::", 32], ["2002::", 16], ["3fff::", 20]] as const) blocked.addSubnet(net, bits, "ipv6");

export function isPublicAddress(ip: string): boolean {
  const family = isIP(ip);
  if (family === 4) return !blocked.check(ip, "ipv4");
  if (family === 6) return global6.check(ip, "ipv6") && !blocked.check(ip, "ipv6");
  return false;
}

export class SiteError extends Error {}

const publicLookup: LookupFunction = (host, options, done) => {
  dnsLookup(host, { ...options, all: true }, (err, found) => {
    if (err) { done(err, "", 0); return; }
    const list = found.filter((a) => isPublicAddress(a.address));
    if (!list.length || list.length !== found.length) { done(new SiteError("not public") as NodeJS.ErrnoException, "", 0); return; }
    if (options.all) done(null, list); else done(null, list[0].address, list[0].family);
  });
};

export type Page = { status: number; type: string; body: string; url: string; robotsHeader: string };
const UA = "JasonWallsSiteCheck/1.0 (+https://jason-walls.vercel.app/check)";

function once(url: URL, maxBytes: number, deadline: number): Promise<Page & { location?: string }> {
  return new Promise((resolve, reject) => {
    const left = deadline - Date.now();
    if (left <= 0) { reject(new SiteError("slow")); return; }
    const req = (url.protocol === "https:" ? https : http).request(
      url,
      { method: "GET", lookup: publicLookup, agent: false, headers: { "User-Agent": UA, Accept: "text/html,application/xml,text/plain,*/*;q=0.5", "Accept-Encoding": "gzip, br, deflate" } },
      (res) => {
        const base = {
          status: res.statusCode ?? 0, type: String(res.headers["content-type"] ?? ""), url: url.href,
          robotsHeader: String(res.headers["x-robots-tag"] ?? ""), location: res.headers.location,
        };
        if (base.status >= 300 && base.status < 400 && base.location) { res.destroy(); finish({ ...base, body: "" }); return; }
        const enc = String(res.headers["content-encoding"] ?? "").toLowerCase();
        const unzip = enc === "gzip" ? createGunzip() : enc === "br" ? createBrotliDecompress() : enc === "deflate" ? createInflate() : null;
        const out = unzip ? res.pipe(unzip) : res;
        const chunks: Buffer[] = [];
        let size = 0;
        const end = () => finish({ ...base, body: Buffer.concat(chunks).subarray(0, maxBytes).toString("utf8") });
        out.on("data", (c: Buffer) => { chunks.push(c); size += c.length; if (size >= maxBytes) { end(); res.destroy(); unzip?.destroy(); } });
        out.on("end", end);
        out.on("error", fail);
        res.on("error", fail);
      },
    );
    const timer = setTimeout(() => { fail(new SiteError("slow")); req.destroy(); }, left);
    function finish(p: Page & { location?: string }) { clearTimeout(timer); resolve(p); }
    function fail(e: Error) { clearTimeout(timer); reject(e); }
    req.on("error", fail);
    req.end();
  });
}

export async function safeFetch(start: URL, { maxBytes = 1_500_000, ms = 8000, hops = 4 } = {}): Promise<Page> {
  const deadline = Date.now() + ms;
  let url = start;
  for (let i = 0; i <= hops; i++) {
    if (!/^https?:$/.test(url.protocol) || url.port || url.username || url.password) throw new SiteError("not public");
    const literal = url.hostname.replace(/^\[|\]$/g, "");
    if (isIP(literal) && !isPublicAddress(literal)) throw new SiteError("not public"); // Node skips lookup for a literal address
    const page = await once(url, maxBytes, deadline);
    if (!page.location) return page;
    url = new URL(page.location, url);
  }
  throw new SiteError("redirects");
}
