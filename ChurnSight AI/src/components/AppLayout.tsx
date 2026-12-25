"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import type { SessionUser } from "@/types";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setUser(d.user);
      });
  }, []);

  return (
    <div className="relative min-h-screen bg-ember">
      <div className="hud-grid pointer-events-none fixed inset-0 opacity-20" />
      <Sidebar user={user} />
      <main className="relative ml-[260px] min-h-screen">{children}</main>
    </div>
  );
}
