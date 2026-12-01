import { revalidatePath } from "next/cache";

// On-demand revalidation, as a PIM or admin panel would call it after a price change.
// POST /api/revalidate?path=/isr/p/lampa-led. Limited to ISR demo pages.
export async function POST(request: Request) {
  const path = new URL(request.url).searchParams.get("path") ?? "";
  if (!/^\/isr(-shift)?\/p\/[\w-]+$/.test(path)) {
    return Response.json({ error: "path must look like /isr/p/<slug>" }, { status: 400 });
  }
  revalidatePath(path);
  return Response.json({ revalidated: path, at: new Date().toISOString() });
}
