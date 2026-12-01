import type { ReactNode } from "react";
import { ShopHeader } from "@/components/ShopHeader";
import { ClientUserBar } from "@/components/ClientUserBar";

// Like gsp, but fetch has no cache options.
export default async function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <ShopHeader variant="gsp-default" mode="default" userSlot={<ClientUserBar reserve={true} />} />
      {children}
    </>
  );
}
