# SSR → ISR in Next.js 16: demo

The same product page in several variants, from plain SSR to working ISR, with the mistakes in between.
Next 16.4.5, App Router, without `cacheComponents`.

```bash
npm install
cp .env.example .env.local
npm run api                          # slow API on :4500 (product 1500 ms, menu 300 ms)
npm run build && npm start -- -p 3600
```

| Route | What it shows |
|---|---|
| `/ssr/p/lampa-led` | layout reads the session cookie, every fetch is `no-store` |
| `/naive/p/lampa-led` | the same + `export const revalidate = 60` |
| `/gsp-default/p/lampa-led` | no cookies, plain `fetch`, no `generateStaticParams` |
| `/gsp/p/lampa-led` | as above, `fetch` with `next.revalidate` (data cache, no page cache) |
| `/broken/p/lampa-led` | `generateStaticParams` + cookie in the layout: 500 in production |
| `/nostore/p/lampa-led` | `generateStaticParams` + `no-store`: 500 in production |
| `/force/p/lampa-led` | `force-static`: cached, but every user is a guest |
| `/isr/p/lampa-led` | ISR, user bar read in the browser with its space reserved |
| `/isr-shift/p/lampa-led` | the same without reserved space (CLS) |

Sign in as a demo customer: `/session?user=firma-a`, sign out: `/session`.

## Measuring

```bash
node measure/ttfb.mjs isr --n 5                 # status, x-nextjs-cache, TTFB, API calls per request
node measure/ttfb.mjs force --user firma-a      # with the session cookie
node measure/dev-vs-prod.mjs                    # needs `next dev -p 3601` as well
node measure/cls.mjs isr-shift                  # CLS in installed Chrome, 390 and 1366 px
sh measure/all.sh                               # everything, in an order that keeps the cache honest
sh measure/demo.sh                              # step-by-step walk-through for a recording
sh measure/instances.sh                         # two next start instances behind a proxy, on-demand revalidation (starts and stops everything itself)
```

Results from 29.11.2026: `measure/results/SUMMARY.md`.
