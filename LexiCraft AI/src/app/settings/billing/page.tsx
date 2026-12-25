"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { AppLayout } from "@/components/AppLayout";
import { Check, Loader2, CreditCard } from "lucide-react";
import { Suspense } from "react";

function BillingContent() {
  const searchParams = useSearchParams();
  const success = searchParams.get("success");
  const [plans, setPlans] = useState<Record<string, { name: string; price: number; features: string[]; popular?: boolean }>>({});
  const [current, setCurrent] = useState<{ tier: string | null; status: string | null; trial_ends_at: string | null }>({ tier: null, status: null, trial_ends_at: null });
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/billing")
      .then((r) => r.json())
      .then((d) => {
        setPlans(d.plans || {});
        setCurrent(d.current || {});
      });
  }, []);

  async function subscribe(plan: string) {
    setLoading(plan);
    const res = await fetch("/api/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    } else {
      window.location.reload();
    }
    setLoading(null);
  }

  const planList = Object.entries(plans);

  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl font-semibold text-parchment">Billing & Subscription</h1>
      <p className="mt-1 text-muted">Manage your LexiCraft subscription</p>

      {success && (
        <div className="mt-4 rounded-card border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-gold">
          Payment successful! Your plan is now active.
        </div>
      )}

      <div className="card mt-6 p-5">
        <div className="flex items-center gap-3">
          <CreditCard className="text-gold" size={20} />
          <div>
            <div className="font-medium text-parchment">
              Current Plan: {current.tier ? current.tier.charAt(0).toUpperCase() + current.tier.slice(1) : "Free Trial"}
            </div>
            <div className="text-sm text-muted capitalize">Status: {current.status || "trialing"}</div>
            {current.trial_ends_at && (
              <div className="text-xs text-muted">
                Trial ends: {new Date(current.trial_ends_at).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {planList.map(([key, plan]) => (
          <div
            key={key}
            className={`card p-6 ${plan.popular ? "border-gold shadow-glow-lg" : ""} ${current.tier === key ? "ring-1 ring-gold" : ""}`}
          >
            {plan.popular && (
              <span className="mb-3 inline-block rounded bg-gold/20 px-2 py-0.5 text-xs text-gold">Popular</span>
            )}
            <h3 className="font-serif text-xl text-parchment">{plan.name}</h3>
            <div className="mt-2 font-serif text-3xl font-bold text-gold">
              ${(plan.price / 100).toFixed(0)}<span className="text-sm font-normal text-muted">/mo</span>
            </div>
            <ul className="mt-4 space-y-2">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-muted">
                  <Check className="mt-0.5 shrink-0 text-gold" size={14} /> {f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => subscribe(key)}
              disabled={loading === key || current.tier === key}
              className={`mt-6 w-full ${plan.popular ? "btn-primary" : "btn-secondary"}`}
            >
              {loading === key ? (
                <Loader2 className="mx-auto animate-spin" size={18} />
              ) : current.tier === key ? (
                "Current Plan"
              ) : (
                "Subscribe"
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <AppLayout>
      <Suspense>
        <BillingContent />
      </Suspense>
    </AppLayout>
  );
}
