// Slow product API for the demo. Every response waits a fixed time, like a busy backend.
// GET /menu, GET /products/:slug, GET /__stats (request counter), POST /__reset.
// Same data as lib/demo-data.ts (served by app/demo-api on Vercel); keep both in sync.
import http from "node:http";

const PORT = Number(process.env.PORT ?? 4500);
const PRODUCT_DELAY_MS = Number(process.env.PRODUCT_DELAY_MS ?? 1500);
const MENU_DELAY_MS = Number(process.env.MENU_DELAY_MS ?? 300);

const products = {
  "lampa-led": { slug: "lampa-led", name: "Lampa LED 18 W", price: 129.0, description: "Oprawa sufitowa, barwa 4000 K, 1800 lm." },
  "panel-led": { slug: "panel-led", name: "Panel LED 60×60", price: 189.0, description: "Panel do sufitu modułowego, 40 W, 4000 lm." },
  "tasma-led": { slug: "tasma-led", name: "Taśma LED 5 m", price: 79.0, description: "Taśma 12 V, 60 diod na metr, IP65." },
};
const menu = [
  { label: "Oświetlenie", href: "#" },
  { label: "Kable", href: "#" },
  { label: "Osprzęt", href: "#" },
];

let stats = { total: 0, byPath: {} };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const send = (res, status, body) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};

http
  .createServer(async (req, res) => {
    const { pathname } = new URL(req.url, "http://localhost");
    if (pathname === "/__stats") return send(res, 200, stats);
    if (pathname === "/__reset" && req.method === "POST") {
      stats = { total: 0, byPath: {} };
      return send(res, 200, stats);
    }

    stats.total += 1;
    stats.byPath[pathname] = (stats.byPath[pathname] ?? 0) + 1;

    if (pathname === "/menu") {
      await sleep(MENU_DELAY_MS);
      return send(res, 200, menu);
    }
    const match = pathname.match(/^\/products\/([\w-]+)$/);
    if (match) {
      await sleep(PRODUCT_DELAY_MS);
      const product = products[match[1]];
      return product ? send(res, 200, product) : send(res, 404, { error: "not found" });
    }
    send(res, 404, { error: "not found" });
  })
  .listen(PORT, () => console.log(`demo API on http://localhost:${PORT} (product ${PRODUCT_DELAY_MS} ms, menu ${MENU_DELAY_MS} ms)`));
