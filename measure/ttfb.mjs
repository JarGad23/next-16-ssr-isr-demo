// node measure/ttfb.mjs <variant> [--n 10] [--gap ms] [--slug lampa-led] [--user firma-a] [--base http://localhost:3600] [--save label] [--instances]
// Requests one product page n times with curl and prints, per request: HTTP status, x-nextjs-cache,
// time to first byte, how many calls the page made to the API, who the page says is signed in,
// and when its HTML was rendered.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const variant = args[0];
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
if (!variant) {
  console.error("usage: node measure/ttfb.mjs <variant> [--n 10] [--slug lampa-led] [--user firma-a]");
  process.exit(1);
}
const n = Number(opt("n", 10));
const slug = opt("slug", "lampa-led");
const user = opt("user", null);
const base = opt("base", "http://localhost:3600");
const isLocal = ["localhost", "127.0.0.1"].includes(new URL(base).hostname);
// The request counter exists only on the local API.
const api = opt("api", isLocal ? "http://localhost:4500" : null);
const gap = Number(opt("gap", 0));
// Behind measure/proxy.mjs: show which instance answered (x-demo-instance).
const showInstance = args.includes("--instances");
const url = `${base}/${variant}/p/${slug}`;

// On a deployed demo (or without the local API) the column shows "-".
const apiCalls = async () => {
  if (!api) return null;
  try {
    return (await (await fetch(`${api}/__stats`)).json()).total;
  } catch {
    return null;
  }
};

function request() {
  const marker = "\n__CURL__";
  const out = execFileSync(
    "curl",
    ["-s", "-D", "-", ...(user ? ["-b", `session=${user}`] : []), "-w", `${marker}%{http_code} %{time_starttransfer}`, url],
    { encoding: "utf8", maxBuffer: 10 * 1024 * 1024 },
  );
  const [response, stats] = out.split(marker);
  const [code, ttfb] = stats.trim().split(" ");
  const header = (name) => response.match(new RegExp(`^${name}: (.*)$`, "mi"))?.[1]?.trim() ?? "-";
  return {
    status: Number(code),
    ttfbMs: Math.round(Number(ttfb) * 1000),
    // Next's own header locally; on Vercel the CDN answers with x-vercel-cache instead.
    cache: header("x-nextjs-cache") !== "-" ? header("x-nextjs-cache") : header("x-vercel-cache") !== "-" ? `vercel ${header("x-vercel-cache")}` : "-",
    cacheControl: header("cache-control"),
    instance: header("x-demo-instance"),
    shows: /Zalogowany: <strong>([^<]+)/.exec(response)?.[1] ?? (response.includes("Gość") ? "gość" : "-"),
    renderedAt: /data-rendered="?[^>]*>([^<]+)</.exec(response)?.[1] ?? "-",
  };
}

console.log(`${url}${user ? `  (cookie session=${user})` : ""}`);
console.log(` #  ${showInstance ? "inst  " : ""}status  cache           TTFB      API  widzi    HTML z   cache-control`);
const rows = [];
for (let i = 1; i <= n; i++) {
  const before = await apiCalls();
  const r = request();
  const after = await apiCalls();
  const calls = before === null || after === null ? "-" : after - before;
  rows.push({ ...r, apiCalls: calls });
  console.log(
    `${String(i).padStart(2)}  ${showInstance ? r.instance.padEnd(4) + "  " : ""}${String(r.status).padEnd(6)}  ${r.cache.padEnd(14)}  ${`${r.ttfbMs} ms`.padStart(7)}  ${String(calls).padStart(4)}  ${r.shows.padEnd(7)}  ${r.renderedAt.padEnd(8)} ${r.cacheControl}`,
  );
  if (gap && i < n) await new Promise((resolve) => setTimeout(resolve, gap));
}
const ttfbs = rows.map((r) => r.ttfbMs).sort((a, b) => a - b);
const median = ttfbs[Math.floor(ttfbs.length / 2)];
const total = rows.some((r) => r.apiCalls === "-") ? null : rows.reduce((s, r) => s + r.apiCalls, 0);
console.log(`mediana TTFB ${median} ms` + (total === null ? "" : ` · zapytań do API: ${total} na ${n} wejść`));

const label = opt("save", null);
if (label) {
  mkdirSync(new URL("./results/", import.meta.url), { recursive: true });
  const file = new URL(`./results/ttfb-${label}.json`, import.meta.url);
  writeFileSync(file, JSON.stringify({ url, user, n, date: new Date().toISOString(), medianTtfbMs: median, apiCalls: total, rows }, null, 2));
}
