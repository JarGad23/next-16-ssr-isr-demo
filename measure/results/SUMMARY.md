# Results, 29.11.2026

Next 16.4.5 (Turbopack), React 19.3.0, Node 26.9.0, macOS 26.6.2, Apple M5 Max. Demo API on localhost:
product 1500 ms, menu 300 ms. Everything is local `next start` unless the row says `next dev`.
Lab numbers, valid for before/after on this machine only. Raw output: `all.txt`, `ttfb-*.json`,
`dev-vs-prod.txt`, `cls.txt`, `build.txt`.

## Route table (`next build`)

| Variant | Symbol |
|---|---|
| ssr, naive, gsp, gsp-default | `ƒ` |
| broken, nostore, isr, isr-shift | `●` |
| force | `○` |

## TTFB and API calls (fresh build, order as in `all.sh`)

| Variant | Status | `x-nextjs-cache` | TTFB median | API calls |
|---|---|---|---|---|
| ssr | 200 | – | 1513 ms | 2 per request |
| ssr + cookie firma-a | 200 | – | 1512 ms | 2 per request, shows firma-a |
| naive (`revalidate = 60` only) | 200 | – | 1510 ms | 2 per request |
| gsp-default (no cookies, plain `fetch`, no `generateStaticParams`) | 200 | – | 1512 ms | 2 per request |
| gsp (as above, `fetch` with `next.revalidate`) | 200 | – | 1509 ms first, then 7–8 ms | 1 in 5; HTML rendered again on every request (timestamp changes), `Cache-Control: private, no-store` |
| broken (`generateStaticParams` + cookie in layout) | **500** | – | 3–6 ms | 0, log `digest: 'DYNAMIC_SERVER_USAGE'` |
| nostore (`generateStaticParams` + `no-store`) | **500** | – | 3–4 ms | 0, same digest |
| force (`force-static`) + cookie firma-a | 200 | MISS → HIT | 1 ms on HIT | shows **gość** |
| isr | 200 | MISS → HIT | 1575 ms MISS, 1 ms HIT | 2 on MISS, then 0 |

100 visits: ssr 1510 ms median, **200** API calls; isr < 1 ms median, **2** API calls (one regeneration).

Freshness (`isr`, 4 requests 31 s apart, `revalidate = 60`): request at 10:36:34 got **STALE** with HTML from
10:33:21 (3 min old, the page had no visits in between); the next one got HIT with a new render. The first
visitor after the window always gets the old page, however old it is (`stale-while-revalidate=31535940`).

## `next dev` vs `next start` (cookie session=firma-a)

| Variant | dev | start |
|---|---|---|
| broken | 200, shows firma-a | **500** |
| nostore | 200 | **500** |
| force | 200, shows gość | 200 HIT, shows gość |
| others | 200 | 200 |

`force-static` is visible in dev if you test signed in; `broken`/`nostore` are not visible in dev at all.

## CLS, signed in (390 px CPU 4× slow network / 1366 px, median of 3)

| Variant | 390 px | 1366 px |
|---|---|---|
| ssr | 0.000 | 0.000 |
| isr (48 px user bar, space reserved) | 0.000 | 0.000 |
| isr-shift (same bar, nothing reserved) | **0.046** | **0.013** |

Source of the shift: `main.product` pushed down by the bar after `/api/me` answers.

## Cache Components (copy with `cacheComponents: true`, build only)

1. `export const revalidate` and `export const dynamic` are build errors: “Route segment config … is not compatible with `nextConfig.cacheComponents`”.
2. `generateStaticParams` returning `[]` is a build error: “must return at least one result”.
3. With one param, the build stops on `cookies()` / uncached `fetch` outside `<Suspense>`: “Next.js encountered uncached or runtime data during prerendering”, with three suggested fixes (Suspense, `"use cache"`, `instant = false`).

So the same mistake that gives 500 in production on the classic model stops the build with Cache Components.
Not tested: runtime behaviour of a fixed Cache Components version.

## Vercel production (29.11.2026, https://next-16-ssr-isr-demo.vercel.app)

Personal scope `jarosz23s-projects`, functions in `iad1` (`x-vercel-id: arn1::iad1::…`), demo API as route handlers of
the same app. curl from Poland, new connection per request (TLS included). No API counter on Vercel.

| Variant | Status | `x-vercel-cache` | TTFB | Notes |
|---|---|---|---|---|
| ssr | 200 | MISS on every request | 1.8–2.8 s | `private, no-store` |
| naive | 200 | MISS | 1.8–2.6 s | |
| gsp-default | 200 | MISS | 1.8 s | |
| gsp (`next.revalidate` fetch) | 200 | MISS | 1.8 s first, then 250–400 ms | data cache, render per request |
| broken | **500** | MISS | 0.4–3.5 s | confirmed on Vercel |
| nostore | **500** | MISS | 0.4–3.5 s | confirmed on Vercel |
| force + cookie firma-a | 200 | HIT | ~100–140 ms | shows **gość** |
| isr (`tasma-led`, clean) | 200 | first 1954 ms, then HIT | ~105–125 ms on HIT | |

- Vercel does not send `x-nextjs-cache`; the signal is `x-vercel-cache`. A dynamic page also shows `MISS`, so read it together with `Cache-Control` (`private, no-store` = dynamic).
- Cached pages get `Cache-Control: public, max-age=0, must-revalidate` (the `s-maxage` from `next start` is not passed to the browser).
- The first ISR run on `lampa-led` was not clean (416 ms "first request"): `broken` had fetched the same product with the same options a moment earlier and filled the shared data cache.
- STALE on Vercel confirmed: 4 requests 15 s apart on `tasma-led` → HIT, **STALE** (HTML 11:59:28), HIT with new HTML 12:00:42.
- A new deployment resets the page (ISR) cache but not the data cache: after redeploy `isr/tasma-led` was MISS in 1073 ms and `gsp/panel-led` stayed at ~420 ms. `vercel cache purge` clears both: next `isr/lampa-led` MISS 2486 ms. Right after the purge two more requests were MISS (~400 ms, new render each), then HIT ~115 ms.

## 01.12.2026

- Vercel, `isr/lampa-led`, last visit 29.11 ~13:00 Warsaw, no deploy or purge since: first request on 01.12 11:56 got **STALE** in ~330 ms, `Age: 168997` (~47 h), `Date: Sun, 29 Nov 2026 12:00:09 GMT`, page rendered 13:00:09. Refresh: HIT, `Age: 17`, new render 11:56:49. Vercel docs: ISR cache kept until 31 days without access.
- Vercel, `isr/tasma-led`: MISS ~3.6 s with a fresh render, but its last event before was `vercel cache purge` (29.11 12:44), so it says nothing about retention.
- Two `next start` instances, each with its own copy of the build, behind a round-robin proxy (`measure/instances.sh`): each instance had its own MISS (1573 ms, 4 API calls for 4 requests), `revalidatePath` through the proxy reached only B; A kept serving HTML from before the revalidation (HIT), B re-rendered in the foreground (MISS 1517 ms, no STALE). Shared disk between instances not tested.
