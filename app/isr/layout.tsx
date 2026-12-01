import type { ReactNode } from "react";
import { ShopHeader } from "@/components/ShopHeader";
import { ClientUserBar } from "@/components/ClientUserBar";

// ISR: shared HTML, the user bar is read in the browser with its space reserved.
export default async function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <ShopHeader variant="isr" mode="cached" userSlot={<ClientUserBar reserve={true} />} />
      {children}
    </>
  );
}
