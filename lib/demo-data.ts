// Data and delays of the demo API. Served by `api/server.mjs` locally (with a request counter)
// and by the route handlers in `app/demo-api` on Vercel.
export const PRODUCT_DELAY_MS = 1500;
export const MENU_DELAY_MS = 300;

export const products: Record<string, { slug: string; name: string; price: number; description: string }> = {
  "lampa-led": { slug: "lampa-led", name: "Lampa LED 18 W", price: 129.0, description: "Oprawa sufitowa, barwa 4000 K, 1800 lm." },
  "panel-led": { slug: "panel-led", name: "Panel LED 60×60", price: 189.0, description: "Panel do sufitu modułowego, 40 W, 4000 lm." },
  "tasma-led": { slug: "tasma-led", name: "Taśma LED 5 m", price: 79.0, description: "Taśma 12 V, 60 diod na metr, IP65." },
};

export const menu = [
  { label: "Oświetlenie", href: "#" },
  { label: "Kable", href: "#" },
  { label: "Osprzęt", href: "#" },
];

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
