import { cookies } from "next/headers";

// Session lookup used by the ISR routes from the browser.
export async function GET() {
  const user = (await cookies()).get("session")?.value ?? null;
  return Response.json({ user }, { headers: { "cache-control": "private, no-store" } });
}
