import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { ShopHeader } from "@/components/ShopHeader";
import { UserBar } from "@/components/UserBar";

// SSR + `revalidate = 60` and nothing else.
export default async function Layout({ children }: { children: ReactNode }) {
  const user = (await cookies()).get("session")?.value ?? null;
  return (
    <>
      <ShopHeader variant="naive" mode="fresh" userSlot={<UserBar user={user} />} />
      {children}
    </>
  );
}
