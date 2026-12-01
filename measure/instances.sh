#!/bin/sh
# Terminal walk-through for a screen recording: the ISR page served by two `next start` instances
# behind a round-robin proxy, each with its own copy of the build (own disk = own cache, like two
# containers). Starts everything itself and stops it on exit. Ports: API 4500, A 3601, B 3602, proxy 3600.
# POSIX sh, macOS and Linux.
cd "$(dirname "$0")/.." || exit 1
ROOT=$(pwd)
PIDS=""
cleanup() { [ -n "$PIDS" ] && kill $PIDS 2>/dev/null; }
trap cleanup EXIT INT TERM
step() { printf '\n\033[1m%s\033[0m\n' "$1"; printf '(Enter)'; read -r _; }
wait_for() { i=0; until curl -s -o /dev/null "$1"; do i=$((i + 1)); [ $i -gt 100 ] && { echo "nie wstało: $1"; exit 1; }; sleep 0.2; done; }

for port in 3600 3601 3602 4500; do
  if lsof -nP -iTCP:$port -sTCP:LISTEN >/dev/null 2>&1; then
    echo "Port $port jest zajęty. Zatrzymaj to, co na nim działa, i uruchom skrypt jeszcze raz."
    exit 1
  fi
done

echo "Przygotowanie: API, build i dwie kopie aplikacji (log w .instances/*.log)"
rm -rf .instances && mkdir -p .instances
node api/server.mjs > .instances/api.log 2>&1 & PIDS="$PIDS $!"
wait_for http://localhost:4500/__stats
npx next build > .instances/build.log 2>&1 || { echo "build nie przeszedł, zobacz .instances/build.log"; exit 1; }
for name in a b; do
  rsync -a --exclude node_modules --exclude .instances --exclude '.env*' --exclude .vercel --exclude measure/results ./ ".instances/$name/"
  ln -s "$ROOT/node_modules" ".instances/$name/node_modules"
done
(cd .instances/a && exec ./node_modules/.bin/next start -p 3601) > .instances/a.log 2>&1 & PIDS="$PIDS $!"
(cd .instances/b && exec ./node_modules/.bin/next start -p 3602) > .instances/b.log 2>&1 & PIDS="$PIDS $!"
node measure/proxy.mjs 3600 A=3601 B=3602 > .instances/proxy.log 2>&1 & PIDS="$PIDS $!"
wait_for http://localhost:3601/
wait_for http://localhost:3602/
wait_for http://localhost:3600/
curl -s -X POST http://localhost:4500/__reset > /dev/null
echo "Gotowe: proxy :3600 → A :3601, B :3602"

step "1. Dwie instancje za load balancerem: 4 wejścia na tę samą stronę ISR"
node measure/ttfb.mjs isr --n 4 --instances

step "2. Zmiana ceny w PIM: rewalidacja na żądanie przez load balancer"
curl -s -X POST -D - "http://localhost:3600/api/revalidate?path=/isr/p/lampa-led" | grep -iE '^x-demo-instance|revalidated' | sed 's/\r$//'

step "3. Kolejne 4 wejścia"
node measure/ttfb.mjs isr --n 4 --instances

step "Koniec. Enter zatrzymuje serwery."
