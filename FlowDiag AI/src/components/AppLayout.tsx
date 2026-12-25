"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import { DemoBanner, SubscriptionBanner } from "./DemoBanner";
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
    <div className="min-h-screen bg-navy blueprint-grid">
      <div className="pointer-events-none fixed inset-0 hud-scanlines opacity-20" />
      <Sidebar user={user} />
      <div className="relative ml-[240px] min-h-screen">
        <div className="absolute left-0 top-0 h-full w-px bg-accent/10" />
        {user && <DemoBanner isDemo={user.is_demo} />}
        {user && !user.is_demo && (
          <SubscriptionBanner
            status={user.subscription_status}
            trialEndsAt={user.trial_ends_at}
            expiresAt={user.subscription_expires_at}
          />
        )}
        {children}
      </div>
    </div>
  );
}
