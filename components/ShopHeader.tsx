import Link from "next/link";
import type { ReactNode } from "react";
import { getMenu, type FetchMode } from "@/lib/api";

export async function ShopHeader({ variant, mode, userSlot }: { variant: string; mode: FetchMode; userSlot: ReactNode }) {
  const menu = await getMenu(mode);
  return (
    <header className="header">
      <div className="header-row">
        <Link href="/" className="logo">LED Hurt</Link>
        <nav>
          {menu.map((item) => (
            <a key={item.label} href={item.href}>{item.label}</a>
          ))}
        </nav>
        <span className="variant">{variant}</span>
      </div>
      {userSlot}
    </header>
  );
}
