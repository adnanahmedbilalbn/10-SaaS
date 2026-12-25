"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ArrowRight, Check, Loader2 } from "lucide-react";

export default function RequestDemoPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", company: "", role: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSubmitted(true);
    setLoading(false);
  };

  if (submitted) {
    return (
      <AuthLayout title="Demo access sent" subtitle="Check your inbox for next steps">
        <div className="animate-scale-in rounded-2xl border border-line bg-card p-8 text-center shadow-card">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft">
            <Check size={28} className="text-accent" />
          </div>
          <p className="mb-2 font-semibold text-ink">We&apos;ll email you within 24 hours</p>
          <p className="mb-6 text-sm text-muted">
            Your demo link:{" "}
            <span className="font-mono text-accent">
              {typeof window !== "undefined" ? window.location.origin : ""}/demo
            </span>
          </p>
          <p className="mb-6 text-sm text-muted">
            Or try the instant demo now — no wait, sample data included.
          </p>
          <Link href="/login?demo=1" className="btn-primary w-full">
            Try instant demo
            <ArrowRight size={16} />
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Request a demo"
      subtitle="We'll send you a private demo link — separate from the production app"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {[
          { key: "name", label: "Full name", placeholder: "Alex Morgan" },
          { key: "email", label: "Work email", placeholder: "you@company.com", type: "email" },
          { key: "company", label: "Company", placeholder: "Acme Inc." },
          { key: "role", label: "Role", placeholder: "CEO, Consultant, etc." },
        ].map((field, i) => (
          <div key={field.key} className={`animate-slide-in ${i > 0 ? `animate-delay-${i}00` : ""}`}>
            <label className="mb-2 block text-sm font-medium text-ink">{field.label}</label>
            <input
              type={field.type || "text"}
              required
              className="input-field"
              placeholder={field.placeholder}
              value={form[field.key as keyof typeof form]}
              onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
            />
          </div>
        ))}

        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
          {loading ? <Loader2 size={18} className="animate-spin" /> : <>Request demo access <ArrowRight size={16} /></>}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Need it now?{" "}
        <Link href="/login?demo=1" className="font-semibold text-accent hover:underline">
          Try instant demo
        </Link>
      </p>
    </AuthLayout>
  );
}
