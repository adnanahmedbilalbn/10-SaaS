"use client";

import { useEffect, useState } from "react";
import type { SessionUser } from "@/types";
import { Sidebar } from "@/components/Sidebar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user || null));
  }, []);

  return (
    <div className="dashboard-shell swiss-grid">
      <Sidebar user={user} />
      <main className="ml-[260px] min-h-screen">
        <div className="border-b border-border/60 bg-surface/30 px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted">LexiCraft Workspace</div>
            <div className="h-px flex-1 mx-6 bg-border/60" />
            <div className="text-[10px] uppercase tracking-[0.2em] text-gold/60">Secure Session</div>
          </div>
        </div>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
