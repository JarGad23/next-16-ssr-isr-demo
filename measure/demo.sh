#!/bin/sh
# Terminal walk-through for a screen recording (cmd+shift+5 on macOS).
# Needs `npm run api` and a fresh `rm -rf .next && npm run build && npm start -- -p 3600`.
# force and broken use panel-led, so the ISR step still starts with a real MISS on lampa-led.
cd "$(dirname "$0")/.."
step() { printf '\n\033[1m%s\033[0m\n' "$1"; printf '(Enter)'; read -r _; }

step "1. SSR: każde wejście czeka na API"
node measure/ttfb.mjs ssr --n 5
step "2. Dopisane revalidate = 60. Coś się zmieniło?"
node measure/ttfb.mjs naive --n 5
step "3. ISR z generateStaticParams, ale layout dalej czyta cookie"
node measure/ttfb.mjs broken --n 3 --slug panel-led
step "4. 'Naprawa' przez force-static, zalogowany jako firma-a"
node measure/ttfb.mjs force --n 3 --user firma-a --slug panel-led
step "5. ISR: MISS, potem HIT"
node measure/ttfb.mjs isr --n 5
step "6. 100 wejść: ile zapytań do API?"
node measure/ttfb.mjs ssr --n 100 | tail -1
node measure/ttfb.mjs isr --n 100 | tail -1
