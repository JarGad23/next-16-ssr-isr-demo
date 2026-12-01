// node measure/dev-vs-prod.mjs [--dev http://localhost:3601] [--prod http://localhost:3600]
// The same product page of every variant in `next dev` and `next start`: HTTP status and
// who the page shows when the request carries the cookie session=firma-a.
const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const dev = opt("dev", "http://localhost:3601");
const prod = opt("prod", "http://localhost:3600");
const variants = ["ssr", "naive", "gsp-default", "gsp", "broken", "nostore", "force", "isr"];

async function probe(base, variant) {
  const res = await fetch(`${base}/${variant}/p/tasma-led`, { headers: { cookie: "session=firma-a" } });
  const html = await res.text();
  const shows = /Zalogowany: <strong>([^<]+)/.exec(html)?.[1] ?? (html.includes("Gość") ? "gość" : "-");
  return `${res.status} ${(res.headers.get("x-nextjs-cache") ?? "-").padEnd(5)} ${shows}`;
}

console.log("wariant       next dev              next start");
for (const v of variants) {
  console.log(`${v.padEnd(12)}  ${(await probe(dev, v)).padEnd(20)}  ${await probe(prod, v)}`);
}
