import { ProductView } from "@/components/ProductView";

export const revalidate = 60;

export default async function Page({ params }: PageProps<"/naive/p/[slug]">) {
  const { slug } = await params;
  return <ProductView slug={slug} mode="fresh" />;
}
