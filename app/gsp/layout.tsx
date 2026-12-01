import type { ReactNode } from "react";
import { ShopHeader } from "@/components/ShopHeader";
import { ClientUserBar } from "@/components/ClientUserBar";

// Cacheable data and no cookies, but no generateStaticParams.
export default async function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <ShopHeader variant="gsp" mode="cached" userSlot={<ClientUserBar reserve={true} />} />
      {children}
    </>
  );
}
