import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { ShopHeader } from "@/components/ShopHeader";
import { UserBar } from "@/components/UserBar";

// The broken variant silenced with dynamic = 'force-static'.
export default async function Layout({ children }: { children: ReactNode }) {
  const user = (await cookies()).get("session")?.value ?? null;
  return (
    <>
      <ShopHeader variant="force" mode="cached" userSlot={<UserBar user={user} />} />
      {children}
    </>
  );
}
