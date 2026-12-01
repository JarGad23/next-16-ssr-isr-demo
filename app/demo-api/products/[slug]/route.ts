import { PRODUCT_DELAY_MS, products, sleep } from "@/lib/demo-data";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: RouteContext<"/demo-api/products/[slug]">) {
  const { slug } = await params;
  await sleep(PRODUCT_DELAY_MS);
  const product = products[slug];
  return product ? Response.json(product) : Response.json({ error: "not found" }, { status: 404 });
}
