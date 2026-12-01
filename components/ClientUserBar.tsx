"use client";

import { useEffect, useState } from "react";
import { UserBar } from "./UserBar";

// The same bar on ISR routes: the HTML is shared by everyone, so the user is read in the browser.
// `reserve` keeps the bar's height in the layout until the answer arrives.
export function ClientUserBar({ reserve }: { reserve: boolean }) {
  const [user, setUser] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    fetch("/api/me")
      .then((res) => res.json())
      .then((data: { user: string | null }) => setUser(data.user));
  }, []);

  if (user === undefined) return reserve ? <div className="user-bar user-bar--placeholder" aria-hidden /> : null;
  return <UserBar user={user} />;
}
