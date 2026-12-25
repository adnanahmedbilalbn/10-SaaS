"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { PLANS, type PlanKey } from "@/lib/stripe";
import { Check, CreditCard } from "lucide-react";

export default function BillingPage() {
  const [current, setCurrent] = useState<{
    tier: string | null;
    status: string | null;
    trial_ends_at?: string | null;
  }>({ tier: null, status: null });
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/billing")
      .then((r) => r.json())
      .then((d) => {
        if (d.current) setCurrent(d.current);
      });
  }, []);

  async function subscribe(plan: PlanKey) {
    setLoading(plan);
    const res = await fetch("/api/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();
    setLoading(null);
    if (data.url) {
      window.location.href = data.url;
    } else if (data.demo || data.message) {
      setCurrent({
        tier: data.user?.subscription_tier || plan,
        status: data.user?.subscription_status || "active",
      });
    }
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl p-6">
        <div className="mb-6 flex items-center gap-3">
          <CreditCard className="text-amber" size={24} />
          <div>
            <h1 className="font-display text-2xl font-bold text-text">Billing & Subscription</h1>
            <p className="text-sm text-muted">
              Current plan:{" "}
              <span className="font-mono text-amber">{current.tier || "Free trial"}</span>
              {current.status && ` · ${current.status}`}
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {(Object.entries(PLANS) as [PlanKey, (typeof PLANS)[PlanKey]][]).map(([key, plan]) => (
            <div
              key={key}
              className={`card p-6 ${current.tier === key ? "border-amber shadow-lg" : ""}`}
            >
              <h3 className="font-display text-lg font-bold text-text">{plan.name}</h3>
              <div className="mt-2">
                {plan.price > 0 ? (
                  <>
                    <span className="font-mono text-3xl font-bold text-text">
                      ${plan.price / 100}
                    </span>
                    <span className="text-muted">/mo</span>
                  </>
                ) : (
                  <span className="font-mono text-3xl font-bold text-text">Custom</span>
                )}
              </div>
              <ul className="mt-4 space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted">
                    <Check size={14} className="shrink-0 text-amber" /> {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => subscribe(key)}
                disabled={loading === key || current.tier === key}
                className={`mt-6 w-full ${current.tier === key ? "btn-secondary" : "btn-primary"}`}
              >
                {current.tier === key
                  ? "Current plan"
                  : loading === key
                    ? "Loading..."
                    : key === "chain"
                      ? "Contact sales"
                      : "Subscribe"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
