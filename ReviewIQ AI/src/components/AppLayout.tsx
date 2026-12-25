"use client";

import { useEffect, useState } from "react";
import type { SessionUser } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { Activity, BarChart3 } from "lucide-react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user || null));
  }, []);

  return (
    <div className="min-h-screen bg-abyss">
      <div className="data-grid pointer-events-none fixed inset-0 opacity-20" />
      <Sidebar user={user} />
      <div className="ml-[260px] flex min-h-screen flex-col">
        <header className="analytics-topbar sticky top-0 z-30 flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <BarChart3 size={16} className="text-coral" />
            <span className="font-display text-sm font-semibold text-text">Analytics Dashboard</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5 text-positive">
              <Activity size={12} className="animate-pulse" /> Real-time sync
            </span>
            <span className="chromatic-text font-mono text-coral">v2.4</span>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
