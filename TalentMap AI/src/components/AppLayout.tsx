"use client";

import { useEffect, useState } from "react";
import type { SessionUser } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { Search, Sparkles } from "lucide-react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user || null));
  }, []);

  return (
    <div className="min-h-screen bg-slate">
      <div className="spatial-grid pointer-events-none fixed inset-0 opacity-15" />
      <div className="pointer-events-none fixed left-1/2 top-0 h-full w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-citrus/5 to-transparent" />
      <Sidebar user={user} />
      <div className="ml-[260px] flex min-h-screen flex-col">
        <header className="spatial-topbar sticky top-0 z-30 flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <Search size={16} className="text-citrus" />
            <span className="font-display text-sm font-semibold text-text">Talent Network</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted">
            <Sparkles size={12} className="text-citrus" />
            <span>Spotlight search active</span>
          </div>
        </header>
        <main className="relative flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
