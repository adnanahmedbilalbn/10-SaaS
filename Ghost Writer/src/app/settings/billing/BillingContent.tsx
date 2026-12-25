"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { AppLayout } from "@/components/AppLayout";
import { TopBar } from "@/components/Sidebar";
import { SuccessState } from "@/components/SuccessState";
import { PLANS } from "@/lib/stripe";
import { Check, CreditCard, AlertTriangle } from "lucide-react";

export default function BillingContent() {
  const searchParams = useSearchParams();
  const [billing, setBilling] = useState<{
    tier: string | null;
    status: string;
    expires_at: string | null;
    trial_ends_at: string | null;
    is_demo: boolean;
  } | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/billing")
      .then((r) => r.json())
      .then(setBilling);
  }, []);

  const subscribe = async (plan: string) => {
    setLoading(plan);
    try {
      const res = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else if (data.success) {
        const refreshed = await fetch("/api/billing").then((r) => r.json());
        setBilling(refreshed);
      }
    } finally {
      setLoading(null);
    }
  };

  const cancel = async () => {
    setLoading("cancel");
    try {
      const res = await fetch("/api/billing", { method: "DELETE" });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else {
        const refreshed = await fetch("/api/billing").then((r) => r.json());
        setBilling(refreshed);
      }
    } finally {
      setLoading(null);
    }
  };

  const statusLabel: Record<string, { text: string; color: string }> = {
    trialing: { text: "Free trial", color: "text-accent" },
    active: { text: "Active", color: "text-accent" },
    past_due: { text: "Past due", color: "text-accent" },
    canceled: { text: "Canceled", color: "text-muted" },
    expired: { text: "Expired", color: "text-muted" },
    none: { text: "No plan", color: "text-muted" },
  };

  return (
    <AppLayout>
      <TopBar title="Billing" subtitle="Manage your subscription and payment" />

      <div className="mx-auto max-w-4xl p-8">
        {searchParams.get("success") && (
          <div className="mb-6">
            <SuccessState message="Subscription activated successfully!" />
          </div>
        )}

        {billing && (
          <div className="mb-8 grid gap-4 md:grid-cols-3">
            <div className="stat-card">
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted">Current plan</p>
              <p className="text-2xl font-bold capitalize text-ink">{billing.tier || "None"}</p>
            </div>
            <div className="stat-card">
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted">Status</p>
              <p className={`text-2xl font-bold capitalize ${statusLabel[billing.status]?.color || "text-ink"}`}>
                {statusLabel[billing.status]?.text || billing.status}
              </p>
            </div>
            <div className="stat-card">
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted">
                {billing.status === "trialing" ? "Trial ends" : "Renews / expires"}
              </p>
              <p className="text-2xl font-bold text-ink">
                {billing.trial_ends_at
                  ? new Date(billing.trial_ends_at).toLocaleDateString()
                  : billing.expires_at
                    ? new Date(billing.expires_at).toLocaleDateString()
                    : "—"}
              </p>
            </div>
          </div>
        )}

        {billing?.is_demo && (
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-accent/20 bg-accent-soft p-5">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-accent" />
            <p className="text-sm text-muted">
              Demo accounts cannot subscribe.{" "}
              <a href="/signup" className="font-medium text-accent hover:underline">
                Create a real account
              </a>{" "}
              to start billing.
            </p>
          </div>
        )}

        <h2 className="mb-6 text-lg font-semibold text-ink">Choose a plan</h2>
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          {Object.entries(PLANS).map(([key, plan]) => (
            <div
              key={key}
              className={`card-hover rounded-2xl border p-6 ${
                billing?.tier === key ? "border-accent shadow-glow" : "border-line"
              }`}
            >
              <h3 className="text-lg font-semibold text-ink">{plan.name}</h3>
              <p className="mt-2 text-3xl font-bold text-ink">
                ${plan.price / 100}
                <span className="text-sm font-normal text-muted">/mo</span>
              </p>
              <ul className="my-6 space-y-2 text-sm text-muted">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-accent" />
                  {"posts" in plan
                    ? plan.posts === -1
                      ? "Unlimited posts"
                      : `${plan.posts} posts/mo`
                    : `${plan.seats} team seats`}
                </li>
                {"seats" in plan && (
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-accent" />
                    White-label reports
                  </li>
                )}
              </ul>
              <button
                onClick={() => subscribe(key)}
                disabled={!!loading || billing?.is_demo || billing?.tier === key}
                className={billing?.tier === key ? "btn-secondary w-full" : "btn-primary w-full"}
              >
                {billing?.tier === key ? "Current plan" : loading === key ? "Processing..." : "Subscribe"}
              </button>
            </div>
          ))}
        </div>

        {billing?.tier && !billing.is_demo && billing.status !== "canceled" && (
          <div className="rounded-2xl border border-line bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-ink">Cancel subscription</h3>
                <p className="text-sm text-muted">Access continues until the end of your billing period</p>
              </div>
              <button onClick={cancel} disabled={loading === "cancel"} className="btn-secondary gap-2 text-sm">
                <CreditCard size={14} />
                {loading === "cancel" ? "Processing..." : "Manage / Cancel"}
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
