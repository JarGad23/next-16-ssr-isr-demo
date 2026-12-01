import { ProductView } from "@/components/ProductView";

export const revalidate = 60;
export const dynamic = "force-static";

export function generateStaticParams() {
  // Nothing at build time: each page is rendered on its first request, then cached.
  return [];
}

export default async function Page({ params }: PageProps<"/force/p/[slug]">) {
  const { slug } = await params;
  return <ProductView slug={slug} mode="cached" />;
}
