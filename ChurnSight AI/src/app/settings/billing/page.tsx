"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { PLANS, type PlanKey } from "@/lib/stripe";
import { Check, CreditCard } from "lucide-react";

export default function BillingPage() {
  const [current, setCurrent] = useState<{ tier: string | null; status: string | null }>({ tier: null, status: null });
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/billing")
      .then((r) => r.json())
      .then((d) => { if (d.current) setCurrent(d.current); });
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
    } else if (data.demo) {
      if (data.user?.subscription_tier) {
        setCurrent({ tier: data.user.subscription_tier, status: data.user.subscription_status || "active" });
      } else {
        setCurrent({ tier: plan, status: "active" });
      }
    }
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl p-6">
        <div className="mb-6 flex items-center gap-3">
          <CreditCard className="text-accent" size={24} />
          <div>
            <h1 className="text-2xl font-bold text-ink">Billing & Subscription</h1>
            <p className="text-sm text-muted">
              Current plan: <span className="font-mono text-accent">{current.tier || "Free trial"}</span>
              {current.status && ` · ${current.status}`}
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {(Object.entries(PLANS) as [PlanKey, typeof PLANS.growth][]).map(([key, plan]) => (
            <div
              key={key}
              className={`card p-6 ${current.tier === key ? "border-accent shadow-glow" : ""}`}
            >
              <h3 className="text-lg font-bold text-ink">{plan.name}</h3>
              <div className="mt-2">
                {plan.price > 0 ? (
                  <>
                    <span className="font-mono text-3xl font-bold text-ink">${plan.price / 100}</span>
                    <span className="text-muted">/mo</span>
                  </>
                ) : (
                  <span className="font-mono text-3xl font-bold text-ink">Custom</span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted">
                {(plan.accounts as number) < 0
                  ? "Unlimited customers"
                  : `Up to ${plan.accounts} customers`}
              </p>
              <ul className="mt-4 space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted">
                    <Check size={14} className="text-safe shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => subscribe(key)}
                disabled={loading === key || current.tier === key}
                className={`mt-6 w-full ${current.tier === key ? "btn-secondary" : "btn-primary"}`}
              >
                {current.tier === key ? "Current plan" : loading === key ? "Loading..." : key === "enterprise" ? "Contact sales" : "Subscribe"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
