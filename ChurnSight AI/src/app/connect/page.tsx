"use client";

import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Check, Loader2, CreditCard, Database, FileSpreadsheet } from "lucide-react";

const trainingSteps = [
  "Analyzing 247 customers...",
  "Identifying churn patterns in your historical data...",
  "Calibrating behavioral signals...",
  "Model ready. First predictions running...",
];

export default function ConnectPage() {
  const [step, setStep] = useState(1);
  const [stripeDone, setStripeDone] = useState(false);
  const [usageMethod, setUsageMethod] = useState<"segment" | "database" | "csv" | null>(null);
  const [training, setTraining] = useState(false);
  const [trainProgress, setTrainProgress] = useState(0);
  const [loading, setLoading] = useState(false);

  async function connectStripe() {
    setLoading(true);
    const res = await fetch("/api/sync-stripe", { method: "POST" });
    const data = await res.json();
    setLoading(false);
    if (data.synced) {
      setStripeDone(true);
      setStep(2);
    }
  }

  function startTraining() {
    setTraining(true);
    setStep(3);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setTrainProgress(i);
      if (i >= trainingSteps.length) {
        clearInterval(interval);
        setTimeout(() => { window.location.href = "/dashboard"; }, 1500);
      }
    }, 2000);
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl p-6">
        <h1 className="text-2xl font-bold text-ink">Connect your data</h1>
        <p className="mt-2 text-sm text-muted">Three steps to activate your churn prediction model</p>

        <div className="mt-8 flex gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded ${step >= s ? "bg-accent" : "bg-border"}`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="card mt-8 p-8">
            <div className="mb-4 flex items-center gap-3">
              <CreditCard className="text-accent" size={24} />
              <h2 className="text-lg font-bold text-ink">Step 1: Connect Stripe</h2>
            </div>
            <p className="mb-6 text-sm text-muted">
              Pull subscriptions, payments, cancellations, and MRR history automatically.
            </p>
            {stripeDone ? (
              <div className="flex items-center gap-2 rounded-card border border-safe/30 bg-safe/10 p-4 text-safe">
                <Check size={18} /> Found 247 active customers, 12 months of history
              </div>
            ) : (
              <button onClick={connectStripe} disabled={loading} className="btn-primary gap-2">
                {loading ? <Loader2 className="animate-spin" size={18} /> : "Connect Stripe"}
              </button>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="card mt-8 p-8">
            <h2 className="mb-4 text-lg font-bold text-ink">Step 2: Connect product usage</h2>
            <div className="grid gap-4">
              {[
                { id: "segment" as const, icon: Database, label: "Segment", desc: "Paste write key → pulls event data" },
                { id: "database" as const, icon: Database, label: "Direct database", desc: "Postgres connection → map tables" },
                { id: "csv" as const, icon: FileSpreadsheet, label: "Manual CSV", desc: "Upload event log file" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setUsageMethod(opt.id)}
                  className={`flex items-start gap-4 rounded-card border p-4 text-left transition-all ${
                    usageMethod === opt.id ? "border-accent bg-accent/5" : "border-border hover:border-accent/50"
                  }`}
                >
                  <opt.icon className="mt-0.5 text-accent" size={20} />
                  <div>
                    <div className="font-medium text-ink">{opt.label}</div>
                    <div className="text-sm text-muted">{opt.desc}</div>
                  </div>
                </button>
              ))}
            </div>
            {usageMethod && (
              <div className="mt-6">
                {usageMethod === "segment" && (
                  <input className="input-field" placeholder="Segment write key" />
                )}
                {usageMethod === "database" && (
                  <input className="input-field" placeholder="postgresql://user:pass@host:5432/db" />
                )}
                {usageMethod === "csv" && (
                  <input type="file" className="input-field" accept=".csv" />
                )}
                <button onClick={startTraining} className="btn-primary mt-4 w-full">
                  Continue to model training
                </button>
              </div>
            )}
          </div>
        )}

        {step === 3 && training && (
          <div className="card mt-8 p-8">
            <h2 className="mb-6 text-lg font-bold text-ink">Training your churn model...</h2>
            <div className="space-y-4">
              {trainingSteps.map((s, i) => (
                <div key={s} className="flex items-center gap-3">
                  {i < trainProgress ? (
                    <Check className="text-safe" size={18} />
                  ) : i === trainProgress ? (
                    <Loader2 className="animate-spin text-accent" size={18} />
                  ) : (
                    <div className="h-[18px] w-[18px] rounded-full border border-border" />
                  )}
                  <span className={`text-sm ${i <= trainProgress ? "text-ink" : "text-muted"}`}>{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
