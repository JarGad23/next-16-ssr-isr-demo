import type { ReactNode } from "react";
import { ShopHeader } from "@/components/ShopHeader";
import { ClientUserBar } from "@/components/ClientUserBar";

// ISR, but the user bar has no reserved space.
export default async function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <ShopHeader variant="isr-shift" mode="cached" userSlot={<ClientUserBar reserve={false} />} />
      {children}
    </>
  );
}
