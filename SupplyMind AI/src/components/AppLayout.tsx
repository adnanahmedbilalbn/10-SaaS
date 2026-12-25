"use client";

import { useEffect, useState } from "react";
import type { SessionUser } from "@/types";
import { Sidebar } from "@/components/Sidebar";
import { Radio, Shield } from "lucide-react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [time, setTime] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user || null));
  }, []);

  useEffect(() => {
    const tick = () => {
      setTime(new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC");
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-navy">
      <div className="hud-grid pointer-events-none fixed inset-0 opacity-15" />
      <Sidebar user={user} />
      <div className="ml-[260px] flex min-h-screen flex-col">
        <header className="ops-topbar sticky top-0 z-30 flex items-center justify-between px-6 py-2.5">
          <div className="flex items-center gap-3 text-neon">
            <Shield size={14} />
            <span className="font-display text-sm font-bold tracking-wider">COMMAND CENTER</span>
          </div>
          <div className="flex items-center gap-6 font-mono text-[10px]">
            <span className="flex items-center gap-1.5 text-neon">
              <Radio size={10} className="animate-pulse" /> MONITORING
            </span>
            <span className="text-muted">{time}</span>
          </div>
        </header>
        <div className="hud-scanlines pointer-events-none absolute inset-0 ml-[260px] opacity-5" />
        <main className="relative flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
