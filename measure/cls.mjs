// node measure/cls.mjs <variant> [--runs 3] [--base http://localhost:3600]
// CLS of a product page for a signed-in customer (cookie session=firma-a), in installed Chrome:
// phone 390 px (CPU 4x, slow 4G-like network) and desktop 1366 px. Median of the runs.
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const variant = args[0];
const opt = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const runs = Number(opt("runs", 3));
const base = opt("base", "http://localhost:3600");
const url = `${base}/${variant}/p/lampa-led`;

const profiles = [
  { name: "telefon 390 px", viewport: { width: 390, height: 844 }, cpu: 4, net: { latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 } },
  { name: "desktop 1366 px", viewport: { width: 1366, height: 900 }, cpu: 1, net: null },
];
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

const browser = await chromium.launch({ channel: "chrome", headless: true });
console.log(url);
for (const p of profiles) {
  const values = [];
  let last = [];
  for (let i = 0; i < runs; i++) {
    const context = await browser.newContext({ viewport: p.viewport });
    await context.addCookies([{ name: "session", value: "firma-a", domain: new URL(base).hostname, path: "/" }]);
    // getEntriesByType('layout-shift') returns nothing; a buffered observer does.
    await context.addInitScript(() => {
      window.__shifts = [];
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (!e.hadRecentInput) window.__shifts.push({ value: e.value, t: Math.round(e.startTime), nodes: e.sources.map((s) => `${s.node?.nodeName ?? "?"}.${String(s.node?.className ?? "").split(" ")[0]}`) });
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    if (p.cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: p.cpu });
    if (p.net) await cdp.send("Network.emulateNetworkConditions", { offline: false, ...p.net });
    await page.goto(url, { waitUntil: "load" });
    await page.waitForTimeout(4000);
    const shifts = await page.evaluate(() => window.__shifts);
    values.push(shifts.reduce((s, e) => s + e.value, 0));
    last = shifts.map((s) => `${s.value.toFixed(3)} @ ${s.t} ms ${s.nodes.slice(0, 3).join(", ")}`);
    await context.close();
  }
  console.log(`  ${p.name.padEnd(16)} CLS ${median(values).toFixed(3)}  [${values.map((v) => v.toFixed(3)).join(", ")}]  ${last.join(" | ") || "brak przesunięć"}`);
}
await browser.close();
