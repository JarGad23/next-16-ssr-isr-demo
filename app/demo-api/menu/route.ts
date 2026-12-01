import { MENU_DELAY_MS, menu, sleep } from "@/lib/demo-data";

export const dynamic = "force-dynamic";

export async function GET() {
  await sleep(MENU_DELAY_MS);
  return Response.json(menu);
}
