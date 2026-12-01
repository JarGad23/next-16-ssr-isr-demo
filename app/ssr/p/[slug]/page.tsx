import { ProductView } from "@/components/ProductView";

export default async function Page({ params }: PageProps<"/ssr/p/[slug]">) {
  const { slug } = await params;
  return <ProductView slug={slug} mode="fresh" />;
}
