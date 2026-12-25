"use client";

import { useState } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import {
  Check,
  ChevronRight,
  Loader2,
  MapPin,
} from "lucide-react";

const STEPS = [
  { id: 1, title: "Connect Google My Business", desc: "OAuth — pulls profile, reviews, photos, insights" },
  { id: 2, title: "Connect Yelp", desc: "API key or search by business name" },
  { id: 3, title: "Connect Facebook/Instagram", desc: "Meta OAuth for posting and insights" },
  { id: 4, title: "Business Context", desc: "Help Claude personalize your content and responses" },
];

export default function SetupPage() {
  const [step, setStep] = useState(1);
  const [connecting, setConnecting] = useState(false);
  const [complete, setComplete] = useState(false);
  const [form, setForm] = useState({
    cuisine: "Italian — handmade pasta, wood-fired pizza",
    pricePoint: "$$",
    usps: "Family-owned since 1987, Only organic ingredients, Female-owned",
    targetCustomer: "Families and date-night couples in the neighborhood",
    slowestTimes: "Tuesday and Wednesday lunch, 2–4pm weekdays",
  });

  function handleConnect() {
    setConnecting(true);
    setTimeout(() => {
      setConnecting(false);
      if (step < 4) setStep(step + 1);
    }, 1500);
  }

  function handleFinish() {
    setConnecting(true);
    fetch("/api/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cuisine_or_service: form.cuisine,
        price_point: form.pricePoint,
        unique_selling_points: form.usps.split(",").map((s) => s.trim()).filter(Boolean),
        target_customer: form.targetCustomer,
        slowest_days_times: form.slowestTimes,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        setConnecting(false);
        if (data.redirect) {
          setComplete(true);
        }
      })
      .catch(() => setConnecting(false));
  }

  if (complete) {
    return (
      <AppLayout>
        <div className="flex min-h-[80vh] items-center justify-center p-8">
          <div className="business-card max-w-md text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber/15">
              <Check className="h-8 w-8 text-amber" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-text">You&apos;re all set!</h1>
            <p className="mt-2 text-muted">
              LocalPulse is now analyzing your business, competitors, and neighborhood.
              Your first daily briefing is ready.
            </p>
            <Link href="/dashboard" className="btn-primary mt-6 inline-flex">
              Open Daily Briefing <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl p-4 md:p-8">
        <div className="mb-8 text-center">
          <MapPin className="mx-auto h-8 w-8 text-amber" />
          <h1 className="mt-2 font-display text-3xl font-bold text-text">Business Setup</h1>
          <p className="mt-1 text-muted">Connect your accounts and tell us about your business.</p>
        </div>

        {/* Progress */}
        <div className="mb-8 flex justify-between">
          {STEPS.map((s) => (
            <div key={s.id} className="flex flex-1 flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                  s.id < step
                    ? "bg-amber text-dusk"
                    : s.id === step
                      ? "border-2 border-amber text-amber"
                      : "border border-border text-muted"
                }`}
              >
                {s.id < step ? <Check size={14} /> : s.id}
              </div>
              <span className="mt-1 hidden text-[10px] text-muted sm:block">{s.title.split(" ")[0]}</span>
            </div>
          ))}
        </div>

        <div className="business-card">
          <h2 className="font-display text-xl font-semibold text-text">{STEPS[step - 1].title}</h2>
          <p className="mt-1 text-sm text-muted">{STEPS[step - 1].desc}</p>

          {step <= 3 && (
            <div className="mt-6">
              <div className="rounded-card border border-dashed border-border bg-dusk p-8 text-center">
                {connecting ? (
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-amber" />
                    <p className="text-sm text-muted">Connecting...</p>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-muted">
                      {step === 1 && "Sign in with your Google Business account to sync reviews, photos, and insights."}
                      {step === 2 && "Enter your Yelp API key or search for your business by name."}
                      {step === 3 && "Connect your Facebook Page and Instagram Business account via Meta."}
                    </p>
                    <button onClick={handleConnect} className="btn-primary mt-4">
                      {step === 1 && "Connect Google My Business"}
                      {step === 2 && "Connect Yelp"}
                      {step === 3 && "Connect Facebook/Instagram"}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Cuisine / Service Type</label>
                <input
                  className="input-field"
                  value={form.cuisine}
                  onChange={(e) => setForm({ ...form, cuisine: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Price Point</label>
                <select
                  className="input-field"
                  value={form.pricePoint}
                  onChange={(e) => setForm({ ...form, pricePoint: e.target.value })}
                >
                  {["$", "$$", "$$$", "$$$$"].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Unique Selling Points</label>
                <input
                  className="input-field"
                  placeholder="family-owned since 1987, organic ingredients..."
                  value={form.usps}
                  onChange={(e) => setForm({ ...form, usps: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Target Customer</label>
                <input
                  className="input-field"
                  value={form.targetCustomer}
                  onChange={(e) => setForm({ ...form, targetCustomer: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Slowest Days / Times</label>
                <input
                  className="input-field"
                  value={form.slowestTimes}
                  onChange={(e) => setForm({ ...form, slowestTimes: e.target.value })}
                />
              </div>
              <button onClick={handleFinish} className="btn-primary w-full" disabled={connecting}>
                {connecting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Setting up your business intelligence...
                  </span>
                ) : (
                  "Complete Setup"
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
