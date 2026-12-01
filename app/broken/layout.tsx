import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { ShopHeader } from "@/components/ShopHeader";
import { UserBar } from "@/components/UserBar";

// ISR config, but the layout still reads the session cookie.
export default async function Layout({ children }: { children: ReactNode }) {
  const user = (await cookies()).get("session")?.value ?? null;
  return (
    <>
      <ShopHeader variant="broken" mode="cached" userSlot={<UserBar user={user} />} />
      {children}
    </>
  );
}
