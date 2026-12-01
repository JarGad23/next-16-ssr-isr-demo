#!/bin/sh
# Full measurement in a fixed order. Start from a fresh cache:
#   npm run api                      (terminal 1)
#   rm -rf .next && npm run build && npm start -- -p 3600   (terminal 2)
#   sh measure/all.sh                (terminal 3)
# The data cache is shared by every variant that fetches with revalidate, so the order matters:
# the ISR page goes first to show a real MISS.
set -e
cd "$(dirname "$0")/.."
curl -s -X POST localhost:4500/__reset > /dev/null
node measure/ttfb.mjs isr --n 5 --save isr
node measure/ttfb.mjs ssr --n 5 --save ssr
node measure/ttfb.mjs ssr --n 3 --user firma-a --save ssr-user
node measure/ttfb.mjs naive --n 5 --save naive
node measure/ttfb.mjs gsp-default --n 5 --gap 1000 --save gsp-default
node measure/ttfb.mjs gsp --n 5 --gap 1000 --slug panel-led --save gsp
node measure/ttfb.mjs broken --n 3 --slug panel-led --save broken
node measure/ttfb.mjs nostore --n 3 --save nostore
node measure/ttfb.mjs force --n 3 --user firma-a --slug panel-led --save force-user
# 100 visits: SSR vs ISR, API calls only
node measure/ttfb.mjs ssr --n 100 --save ssr-100 | tail -1
node measure/ttfb.mjs isr --n 100 --save isr-100 | tail -1
# Freshness: 4 requests 31 s apart, 60 s revalidate → HIT, HIT, STALE, HIT with a new render time
node measure/ttfb.mjs isr --n 4 --gap 31000 --save isr-stale
