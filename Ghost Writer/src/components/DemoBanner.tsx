"use client";

import Link from "next/link";
import { Sparkles, X } from "lucide-react";
import { useState } from "react";

export function DemoBanner({ isDemo }: { isDemo: boolean }) {
  const [dismissed, setDismissed] = useState(false);
  if (!isDemo || dismissed) return null;

  return (
    <div className="relative border-b border-accent/20 bg-accent-soft px-6 py-3">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sparkles size={16} className="shrink-0 text-accent" />
          <p className="text-sm text-ink">
            <span className="font-semibold">Demo mode</span> — sample data only.{" "}
            <Link href="/signup" className="text-accent underline underline-offset-2">
              Create your account
            </Link>{" "}
            to connect your own AI & social APIs.
          </p>
        </div>
        <button onClick={() => setDismissed(true)} className="text-muted hover:text-ink">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export function SubscriptionBanner({
  status,
  trialEndsAt,
  expiresAt,
}: {
  status: string;
  trialEndsAt: string | null;
  expiresAt: string | null;
}) {
  if (status === "active") return null;

  const message =
    status === "trialing" && trialEndsAt
      ? `Trial ends ${new Date(trialEndsAt).toLocaleDateString()}`
      : status === "past_due"
        ? "Payment failed — update billing to continue"
        : status === "canceled" || status === "expired"
          ? `Access expires ${expiresAt ? new Date(expiresAt).toLocaleDateString() : "soon"}`
          : null;

  if (!message) return null;

  return (
    <div className="border-b border-accent/20 bg-card px-6 py-2.5 text-center text-sm text-muted">
      {message} —{" "}
      <Link href="/settings/billing" className="font-medium text-accent hover:underline">
        Manage billing
      </Link>
    </div>
  );
}

export function SetupBanner({ needsSetup }: { needsSetup: boolean }) {
  if (!needsSetup) return null;
  return (
    <div className="border-b border-line bg-card px-6 py-2.5 text-center text-sm text-muted">
      Connect your API keys to enable AI generation and publishing —{" "}
      <Link href="/settings/integrations" className="font-medium text-accent hover:underline">
        Set up integrations
      </Link>
    </div>
  );
}
