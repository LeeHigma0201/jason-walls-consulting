// Tells Bing (and the other IndexNow engines) which pages changed. Run after a production deploy: node scripts/indexnow.mjs
// The key is public by design: public/1dce929fdd28277d17f4d45a8d5f10c1.txt proves this host is ours.
const host = "jason-walls.vercel.app";
const key = "1dce929fdd28277d17f4d45a8d5f10c1";
const xml = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log(res.status, urlList.length, "URLs");
if (!res.ok) process.exit(1);
