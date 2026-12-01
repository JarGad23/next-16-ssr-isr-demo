import { products } from "./demo-data";

// Locally: the separate slow API (`npm run api`), which also counts requests.
// On Vercel: the same API as route handlers of this app, on its production domain.
const API_URL =
  process.env.API_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/demo-api`
    : "http://localhost:4500");

export type Product = { slug: string; name: string; price: number; description: string };
export type MenuItem = { label: string; href: string };

// "fresh": every request goes to the API (the old SSR client).
// "cached": the response is kept for 60 s in the Next.js data cache.
// "default": fetch without cache options, as most code is written.
export type FetchMode = "fresh" | "cached" | "default";

const options = (mode: FetchMode): RequestInit =>
  mode === "fresh" ? { cache: "no-store" } : mode === "cached" ? { next: { revalidate: 60 } } : {};

async function get<T>(path: string, mode: FetchMode): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, options(mode));
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

export const getProduct = (slug: string, mode: FetchMode) => get<Product>(`/products/${slug}`, mode);
export const getMenu = (mode: FetchMode) => get<MenuItem[]>("/menu", mode);
export const productSlugs = Object.keys(products);
