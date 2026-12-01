import { getProduct, type FetchMode } from "@/lib/api";

export async function ProductView({ slug, mode }: { slug: string; mode: FetchMode }) {
  const product = await getProduct(slug, mode);
  const renderedAt = new Date().toLocaleTimeString("pl-PL", { timeZone: "Europe/Warsaw" });
  return (
    <main className="product">
      <div className="product-image" aria-hidden />
      <div>
        <h1>{product.name}</h1>
        <p className="price">{product.price.toFixed(2).replace(".", ",")} zł netto</p>
        <p>{product.description}</p>
        <button type="button">Dodaj do koszyka</button>
        <p className="rendered">HTML wygenerowany o <time data-rendered>{renderedAt}</time></p>
      </div>
    </main>
  );
}
