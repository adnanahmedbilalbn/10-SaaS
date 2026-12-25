"use client";

import { useEffect, useState } from "react";
import type { SessionUser } from "@/types";
import { Sidebar } from "@/components/Sidebar";

export function AppLayout({
  user: initialUser,
  children,
  title,
  subtitle,
}: {
  user?: SessionUser | null;
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}) {
  const [user, setUser] = useState<SessionUser | null>(initialUser ?? null);

  useEffect(() => {
    if (initialUser === undefined) {
      fetch("/api/auth/me")
        .then((r) => r.json())
        .then((d) => setUser(d.user || null));
    }
  }, [initialUser]);

  return (
    <div className="dashboard-cinematic">
      <Sidebar user={user} />
      <main className="ml-[260px] min-h-screen">
        <div className="relative border-b border-border/60 bg-obsidian/80 px-8 py-4 backdrop-blur-md">
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-signal/30 to-transparent" />
          {title || subtitle ? (
            <div>
              {title && <h1 className="font-display text-2xl font-bold text-text">{title}</h1>}
              {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <span className="pulse-dot" />
              <span className="font-display text-xs uppercase tracking-wider text-signal/80">Fundraise Command Center</span>
            </div>
          )}
        </div>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
