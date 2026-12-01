import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { ShopHeader } from "@/components/ShopHeader";
import { UserBar } from "@/components/UserBar";

// SSR: session cookie in the layout, every fetch with no-store.
export default async function Layout({ children }: { children: ReactNode }) {
  const user = (await cookies()).get("session")?.value ?? null;
  return (
    <>
      <ShopHeader variant="ssr" mode="fresh" userSlot={<UserBar user={user} />} />
      {children}
    </>
  );
}
