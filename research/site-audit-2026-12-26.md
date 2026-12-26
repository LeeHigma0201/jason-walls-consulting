# Site audit, 2026-12-26

Scope: every page of the consulting site as a stranger at 390 px, then desktop; contact path;
accessibility, performance, security, search basics; every number, credential, client name and
price against its source. Branch `fix/site-audit-2026-12-26`, cut from the live commit `7732ccf`.

Status words: recommended / implemented locally / tested / published / measured.

## Where the site lives

- The site is at **https://jason-walls.vercel.app** only. It has no custom domain.
- **zombiewells.com is not this site.** It resolves to Vercel and serves the Zombie Wells project
  (title "Zombie Wells — Report Abandoned Oil Wells…"). Any map that lists it as the consulting
  domain is wrong.
- Before this audit, production was Vercel build `dpl_7c6nkiHC5p6FHrPxqyczwNfvZaQp` at commit
  `7732ccf`. Pushing to `main` does not deploy; the project has no git link.
- Domain prices on Vercel today (read only, nothing bought): jasonwalls.work $2.99 first year,
  $11.25 renewal · jasonwalls.dev $9.99 / $13 · jasonwalls.io $14.99 / $66.70 ·
  jasonwalls.co $29.99 / $24.80 · jasonwalls.net is taken.

## Fixed and published today

| # | Finding | Evidence | Severity | Status |
|---|---|---|---|---|
| F1 | BendRight shown as "version 1.1" in six places; the store has 1.2 | iTunes lookup API 2026-12-26: v1.2 since 2026-10-28, $6.99. Was in `Proof.tsx`, `AppStoreCard.tsx`, `lib/work.ts`, `lib/schema.tsx`, `public/llms.txt`, `app/v/b/page.tsx` | Medium (a stale fact a buyer can check) | published |
| F2 | `/favicon.ico` returned 404; no site icon at all | `curl -I` on live: 404; browser tab showed the blank default | Low | published (`app/icon.svg`, a plain JW mark, and a redirect from `/favicon.ico`) |
| F3 | About page at 390 px: the ChargeRight row dropped its name under the icon, and the App Store links were 22 px tall | Measured on live at 390 px; WCAG 2.5.8 asks for 24 px | Low | published (row stays inline, links 32 px) |
| F4 | Sitemap dates and the About `dateModified` were stale (/work changed 2026-11-02, said 2026-10-22) | `/sitemap.xml` on live | Low | published |
| F5 | `PORTFOLIO-EVIDENCE.md` still recorded BendRight 1.1 | §1.2 | Low | published (recheck line added; "BendRight 1.2 released" added to the About dates) |

## Needs Jason (nothing changed)

| # | Finding | Evidence | Severity | Status |
|---|---|---|---|---|
| J1 | **The contact form very likely delivers nothing.** With no mail settings the handler answers 503 and the page says "That didn't send. Message me on X…" | Preview build, marked test message: 503 `no mail transport configured`. Production was not probed (no real submissions on a live site), and Vercel settings cannot be read from here. The 2026-11-03 handoff lists the mail settings as still to do | **High** (the only conversion on the site) | recommended: set `GMAIL_USER` and `GMAIL_APP_PASSWORD` (or `RESEND_API_KEY`) and `CONTACT_TO` in Vercel for Production and Preview, then send one real message from a phone |
| J2 | Every price reads "proposed · awaiting approval", on the cards, the footer, `llms.txt` and the agent API, for 64 days | `PRICING_STATUS = "proposed"` in `lib/offers.ts` | High (a buyer reads it as unfinished) | recommended: approve the six prices, or switch the cards to "Ask for a quote". His call |
| J3 | No custom domain; the site sells "on your own domain" from a vercel.app address | see above | Medium | recommended: jasonwalls.work at $2.99 |
| J4 | No public email, no booking link, no LinkedIn | `lib/site.ts`: all three come from settings and are empty | Medium | recommended, after J1 |
| J5 | The first phone screen does not say who the site is for; hero options 4, 5 and 6 at `/v/hero` still wait for a pick | board record `research/board-2026-10-22.md` | Medium | his pick (creative) |
| J6 | Next.js 16.4.2 has 7 moderate advisories fixed in 16.4.5; the build tool itself now prints an upgrade notice | `pnpm audit --prod`: 9 moderate (7 in next, 2 transitive semver). Dependabot branch `dependabot/npm_and_yarn/next-16.4.5` exists | Medium | recommended. Not done today: the install needs about 780 MB and the Mac had about 1 GB free |
| J7 | The favicon is a default mark chosen without a taste review | `app/icon.svg` | Low | his to keep or swap |

## Noted, not fixed

| # | Finding | Evidence | Severity | Status |
|---|---|---|---|---|
| N1 | `/api/subscribe` is a dead endpoint that logs emails; no page uses it | `app/api/subscribe/route.ts` | Low | recommended: remove |
| N2 | `lib/templates.ts` is unused and holds 11 payment links | grep: no importer | Low | recommended: remove or wire |
| N3 | The public agent API (`/api/agent/v1/*`) and its $2 metered brief are live and repeat the "proposed" prices | `/api/agent/v1/catalog` 200 | Low | his call with J2 |
| N4 | The share image uses the older navy look | `/opengraph-image` | Low | cosmetic |
| N5 | Content-Security-Policy has no `script-src`; the contact rate limit is per server instance; no `security.txt` | response headers; `app/api/contact/route.ts` | Low | recommended |
| N6 | BendRight screenshots date from 2026-10-21, before 1.2 | `lib/assets.ts` | Low | not checked against the 1.2 listing |
| N7 | `feat/work-joey` in the main checkout is one docs commit (`63758f8`, AGENTS.md) ahead of live and unpushed; `main` on GitHub is behind what is live | `git log` | Low | recommended: merge this branch to `main` so GitHub matches production |

## Checks that passed

- All 7 sitemap pages, `/v/*`, redirects, `robots.txt`, `sitemap.xml`, `llms.txt`: 200 or the expected 308. 404 page works.
- Outbound links (evchargeright.com, zombiewells.com, liveinflorida.world, GitHub, X, the 890K post, App Store): all 200.
- One h1 per page, no skipped heading levels; title, description, canonical, share tags and structured data present and valid on every page.
- Accessibility at 375 and 1280: no sideways scroll, 0 contrast failures, every link, button and input named, focus and reduced-motion styles present. The only failures were F3.
- Live home page: 431 KB, 34 requests, first byte 221 ms, load 590 ms, layout shift 0 (built-in browser, not throttled).
- Contact handler on localhost with a stubbed mail service: 200, mail addressed to `CONTACT_TO` with reply-to the visitor; bad email 400; honeypot silently dropped; 5 sends then 429.
- Claims: IBEW Local 369, "about 40 sessions a week", 890K views, the Nov 2 client site, four mods and ChargeRight 4.0.1 all match `PORTFOLIO-EVIDENCE.md`. "Master Electrician" appears nowhere.
- Gate on the shipped commit `decf3bd`: `pnpm lint` exit 0, `pnpm build` exit 0 (30 pages).

## Not measured

- Lab phone score and LCP: the PageSpeed API refused the request (429, daily quota).
- Whether production has mail settings (J1).
- Real traffic: the analytics read returned 404 from here.

## Production deploy and live check

- Deployed `decf3bd` to production at 10:25 am ET as Vercel build `dpl_CrpgymyKV9um4qvULui15bq7j98h`
  (READY, aliased to jason-walls.vercel.app). It replaced `dpl_7c6nkiHC5p6FHrPxqyczwNfvZaQp` at `7732ccf`.
- Live check on jason-walls.vercel.app at 390 px: all 7 pages 200; "version 1.2" on `/`, `/work`,
  `/about` and `llms.txt`, "version 1.1" as the current version nowhere; `/favicon.ico` 200
  (image/svg+xml); sitemap dates 2026-12-26 on `/`, `/work`, `/about`; About rows inline with the
  icon, links 32 px tall; no sideways scroll; 404 page still 404; "Master Electrician" nowhere.
- Tags (local): `live/2026-12-26` on `decf3bd`, `last-good/2026-12-26` on `7732ccf`.
- Rollback: redeploy `dpl_7c6nkiHC5p6FHrPxqyczwNfvZaQp` or deploy the `last-good/2026-12-26` commit.
