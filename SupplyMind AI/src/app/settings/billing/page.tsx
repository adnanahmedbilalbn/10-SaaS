"use client";

import { useEffect, useState, Suspense } from "react";
import { AppLayout } from "@/components/AppLayout";
import { PLANS, type PlanKey } from "@/lib/stripe";
import { useSearchParams } from "next/navigation";
import { Check } from "lucide-react";

function BillingContent() {
  const searchParams = useSearchParams();
  const success = searchParams.get("success");
  const [current, setCurrent] = useState<{ tier: string | null; status: string | null }>({ tier: null, status: null });
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/billing").then((r) => r.json()).then((d) => setCurrent(d.current || {}));
  }, []);

  async function handleCheckout(plan: PlanKey) {
    if (plan === "enterprise") return;
    setLoading(plan);
    const res = await fetch("/api/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    else if (data.demo) { setCurrent({ tier: plan, status: "active" }); }
    setLoading(null);
  }

  return (
    <div className="p-8">
      <h1 className="font-display text-2xl font-bold text-text">Billing</h1>
      <p className="mt-1 text-sm text-muted">
        Current plan: <span className="text-neon">{current.tier || "Trial"}</span>
        {current.status && ` (${current.status})`}
      </p>

      {success && (
        <div className="mt-4 rounded-card border border-neon/30 bg-neon/5 px-4 py-3 text-sm text-neon">
          Payment successful! Your plan is now active.
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {(Object.entries(PLANS) as [PlanKey, typeof PLANS[PlanKey]][]).map(([key, plan]) => (
          <div key={key} className={`card p-6 ${"popular" in plan && plan.popular ? "border-neon shadow-glow" : ""}`}>
            {"popular" in plan && plan.popular && <span className="mb-2 inline-block text-xs text-neon">Most Popular</span>}
            <h3 className="font-display text-xl font-bold text-text">{plan.name}</h3>
            <p className="mt-2 font-display text-3xl font-bold text-neon">
              {plan.price ? `$${plan.price / 100}` : "Custom"}<span className="text-sm text-muted">/mo</span>
            </p>
            <ul className="mt-4 space-y-2">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-xs text-muted"><Check size={12} className="text-neon" /> {f}</li>
              ))}
            </ul>
            <button
              onClick={() => handleCheckout(key)}
              disabled={loading === key || current.tier === key}
              className={`mt-6 w-full ${current.tier === key ? "btn-secondary" : "btn-primary"}`}
            >
              {current.tier === key ? "Current Plan" : loading === key ? "Processing..." : key === "enterprise" ? "Contact Sales" : "Subscribe"}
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
      <Suspense fallback={<div className="p-8 text-muted">Loading...</div>}>
        <BillingContent />
      </Suspense>
    </AppLayout>
  );
}
