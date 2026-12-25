"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthLayout } from "./AuthLayout";
import { ArrowRight, Check, Loader2 } from "lucide-react";

export function SignupForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, full_name: fullName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Signup failed");
        return;
      }
      router.push(data.redirect || "/onboarding");
      router.refresh();
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const perks = ["14-day free trial", "Your own API keys", "Voice DNA setup", "Cancel anytime"];

  return (
    <AuthLayout title="Start writing free" subtitle="Create your personal GhostWriter account">
      <ul className="animate-fade-in mb-6 flex flex-wrap gap-2">
        {perks.map((perk) => (
          <li
            key={perk}
            className="flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1 text-xs text-muted"
          >
            <Check size={12} className="text-accent" />
            {perk}
          </li>
        ))}
      </ul>

      <form onSubmit={handleSignup} className="space-y-5">
        {error && (
          <div className="animate-slide-in rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm text-accent">
            {error}
          </div>
        )}

        <div className="animate-slide-in">
          <label className="mb-2 block text-sm font-medium text-ink">Full name</label>
          <input
            type="text"
            required
            className="input-field"
            placeholder="Alex Morgan"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>

        <div className="animate-slide-in animate-delay-100">
          <label className="mb-2 block text-sm font-medium text-ink">Work email</label>
          <input
            type="email"
            required
            className="input-field"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="animate-slide-in animate-delay-200">
          <label className="mb-2 block text-sm font-medium text-ink">Password</label>
          <input
            type="password"
            required
            minLength={8}
            className="input-field"
            placeholder="Min. 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary animate-slide-in animate-delay-300 w-full py-3.5"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <>
              Create account
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-accent hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
