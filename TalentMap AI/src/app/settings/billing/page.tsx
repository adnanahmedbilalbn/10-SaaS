"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { PLANS, type PlanKey } from "@/lib/stripe";
import { CreditCard, Check } from "lucide-react";

export default function BillingPage() {
  const [current, setCurrent] = useState<{
    tier: string | null;
    status: string | null;
    expires_at: string | null;
    trial_ends_at: string | null;
  } | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/billing")
      .then((r) => r.json())
      .then((d) => setCurrent(d.current));
  }, []);

  async function handleSubscribe(plan: PlanKey) {
    setLoading(plan);
    const res = await fetch("/api/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    } else if (data.demo) {
      alert(data.message);
      window.location.reload();
    } else if (data.contact) {
      alert(data.message);
    }
    setLoading(null);
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl p-8">
        <div className="flex items-center gap-3">
          <CreditCard className="h-6 w-6 text-citrus" />
          <div>
            <h1 className="heading-display text-2xl font-bold text-text">Billing</h1>
            <p className="text-sm text-muted">Manage your subscription and payments</p>
          </div>
        </div>

        {current && (
          <div className="card mt-6 p-5">
            <div className="text-sm text-muted">Current Plan</div>
            <div className="mt-1 text-xl font-bold text-text capitalize">
              {current.tier || "Free Trial"} — {current.status}
            </div>
            {current.trial_ends_at && !current.tier && (
              <p className="mt-1 text-xs text-citrus">
                Trial ends {new Date(current.trial_ends_at).toLocaleDateString()}
              </p>
            )}
          </div>
        )}

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {(Object.entries(PLANS) as [PlanKey, (typeof PLANS)[PlanKey]][]).map(([key, plan]) => {
            const isPopular = key === "team";
            return (
            <div
              key={key}
              className={`card p-6 ${isPopular ? "border-citrus shadow-glow" : ""}`}
            >
              {isPopular && (
                <span className="mb-3 inline-block rounded bg-citrus/10 px-2 py-0.5 text-xs text-citrus">
                  Popular
                </span>
              )}
              <h3 className="text-lg font-bold text-text">{plan.name}</h3>
              <div className="mt-2">
                {plan.price > 0 ? (
                  <>
                    <span className="metric-value text-3xl font-bold text-citrus">
                      ${plan.price / 100}
                    </span>
                    <span className="text-muted">/mo</span>
                  </>
                ) : (
                  <span className="text-2xl font-bold text-citrus">Custom</span>
                )}
              </div>
              <ul className="mt-4 space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-muted">
                    <Check size={12} className="mt-0.5 shrink-0 text-citrus" /> {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => handleSubscribe(key)}
                disabled={loading === key || current?.tier === key}
                className={`mt-6 w-full ${isPopular ? "btn-primary" : "btn-secondary"}`}
              >
                {loading === key
                  ? "Processing..."
                  : current?.tier === key
                  ? "Current Plan"
                  : key === "enterprise"
                  ? "Contact Sales"
                  : "Subscribe"}
              </button>
            </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
