"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import { DemoBanner, SubscriptionBanner, SetupBanner } from "./DemoBanner";
import type { SessionUser } from "@/types";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setUser(d.user);
      });
    fetch("/api/settings/integrations")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.integrations) {
          const { anthropic, linkedin, twitter } = d.integrations;
          setNeedsSetup(!anthropic && !linkedin && !twitter);
        }
      });
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar user={user} />
      <div className="ml-[220px] min-h-screen border-l border-line/30">
        {user && <DemoBanner isDemo={user.is_demo} />}
        {user && !user.is_demo && (
          <SubscriptionBanner
            status={user.subscription_status}
            trialEndsAt={user.trial_ends_at}
            expiresAt={user.subscription_expires_at}
          />
        )}
        {user && !user.is_demo && <SetupBanner needsSetup={needsSetup} />}
        <main className="min-h-screen">{children}</main>
      </div>
    </div>
  );
}
