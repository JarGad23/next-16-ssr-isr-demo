import type { ReactNode } from "react";
import { ShopHeader } from "@/components/ShopHeader";
import { ClientUserBar } from "@/components/ClientUserBar";

// ISR config, but the API client still sends no-store.
export default async function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <ShopHeader variant="nostore" mode="fresh" userSlot={<ClientUserBar reserve={true} />} />
      {children}
    </>
  );
}
