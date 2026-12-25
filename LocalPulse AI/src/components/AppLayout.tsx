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
    <div className="dashboard-warm">
      <Sidebar user={user} />
      <main className="ml-0 min-h-screen md:ml-[260px]">
        <div className="sticky top-0 z-30 border-b border-border/60 bg-dusk/80 px-6 py-3 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3">
            <span className="pulse-dot" />
            <span className="font-display text-xs font-medium text-amber">Live neighborhood pulse</span>
            {user?.city && (
              <>
                <span className="text-muted">·</span>
                <span className="text-xs text-muted">{user.city}</span>
              </>
            )}
          </div>
        </div>
        <div className="p-6 md:p-8">{children}</div>
      </main>
    </div>
  );
}
