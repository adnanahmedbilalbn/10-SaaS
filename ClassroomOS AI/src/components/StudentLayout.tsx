"use client";

import { useEffect, useState } from "react";
import type { SessionUser } from "@/types";
import { StudentSidebar } from "@/components/Sidebar";

export function StudentLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user || null));
  }, []);

  return (
    <div className="min-h-screen bg-chalkboard">
      <div className="clay-glow pointer-events-none fixed inset-0" />
      <StudentSidebar user={user} />
      <main className="relative ml-[252px] min-h-screen p-1">
        <div className="min-h-[calc(100vh-8px)] rounded-l-[20px] border-l border-border/50 bg-surface/30 backdrop-blur-sm">
          {children}
        </div>
      </main>
    </div>
  );
}
