"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AppLayout } from "@/components/AppLayout";
import { TopBar } from "@/components/Sidebar";
import { PLANS } from "@/lib/stripe";
import type { PlanKey } from "@/lib/stripe";
import { Check, CreditCard, AlertTriangle, Loader2 } from "lucide-react";
import Link from "next/link";

function BillingContent() {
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
      else if (data.success || data.message) {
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
    past_due: { text: "Past due", color: "text-warning" },
    canceled: { text: "Canceled", color: "text-muted" },
    expired: { text: "Expired", color: "text-muted" },
    none: { text: "No plan", color: "text-muted" },
  };

  const planKeys = Object.keys(PLANS) as PlanKey[];

  return (
    <AppLayout>
      <TopBar title="Billing" subtitle="Manage your subscription and payment" />

      <div className="mx-auto max-w-4xl p-8">
        {searchParams.get("success") && (
          <div className="mb-6 rounded-card border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-accent">
            Subscription activated successfully!
          </div>
        )}

        {billing && (
          <div className="mb-8 grid gap-4 md:grid-cols-3">
            <div className="card p-6">
              <p className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">Current plan</p>
              <p className="text-2xl font-bold capitalize text-ink">{billing.tier || "None"}</p>
            </div>
            <div className="card p-6">
              <p className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">Status</p>
              <p className={`text-2xl font-bold capitalize ${statusLabel[billing.status]?.color || "text-ink"}`}>
                {statusLabel[billing.status]?.text || billing.status}
              </p>
            </div>
            <div className="card p-6">
              <p className="mb-1 font-mono text-xs uppercase tracking-wider text-muted">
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
          <div className="mb-8 flex items-start gap-3 rounded-card border border-warning/20 bg-warning/10 p-5">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-warning" />
            <p className="text-sm text-muted">
              Demo accounts cannot subscribe.{" "}
              <Link href="/signup" className="font-medium text-accent hover:underline">
                Create a real account
              </Link>{" "}
              to start billing.
            </p>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          {planKeys.map((key) => {
            const plan = PLANS[key];
            const isCurrent = billing?.tier === key;
            const priceDisplay = key === "enterprise" ? "Custom" : `$${plan.price / 100}`;

            return (
              <div
                key={key}
                className={`card card-hover relative p-6 ${isCurrent ? "border-accent shadow-glow" : ""}`}
              >
                {isCurrent && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-card bg-accent px-3 py-0.5 font-mono text-xs font-semibold text-navy">
                    CURRENT
                  </span>
                )}
                <h3 className="text-xl font-semibold text-ink">{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-ink">{priceDisplay}</span>
                  {key !== "enterprise" && <span className="text-muted">/mo</span>}
                </div>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-muted">
                      <Check size={16} className="shrink-0 text-accent" />
                      {f}
                    </li>
                  ))}
                </ul>
                {!billing?.is_demo && (
                  <button
                    onClick={() => subscribe(key)}
                    disabled={isCurrent || loading === key}
                    className={`mt-8 w-full ${isCurrent ? "btn-ghost" : "btn-primary"}`}
                  >
                    {loading === key ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : isCurrent ? (
                      "Current plan"
                    ) : key === "enterprise" ? (
                      "Contact Sales"
                    ) : (
                      "Subscribe"
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {billing && !billing.is_demo && billing.tier && billing.status === "active" && (
          <div className="card mt-8 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CreditCard size={20} className="text-accent" />
                <div>
                  <p className="font-medium text-ink">Manage subscription</p>
                  <p className="text-sm text-muted">Cancel or update payment method</p>
                </div>
              </div>
              <button
                onClick={cancel}
                disabled={loading === "cancel"}
                className="btn-secondary text-sm"
              >
                {loading === "cancel" ? <Loader2 size={16} className="animate-spin" /> : "Cancel plan"}
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default function BillingPage() {
  return (
    <Suspense>
      <BillingContent />
    </Suspense>
  );
}
