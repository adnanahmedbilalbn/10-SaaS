"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setSent(true);
    setLoading(false);
  }

  return (
    <AuthLayout title="Reset password" subtitle="We'll send you a link to reset your password">
      {sent ? (
        <div className="space-y-4">
          <div className="rounded-card border border-coral/30 bg-coral/5 px-4 py-3 text-sm text-coral">
            If an account exists for {email}, you&apos;ll receive a reset link shortly.
          </div>
          <Link href="/login" className="btn-secondary block w-full text-center">Back to Sign In</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="you@company.com" required />
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
          <Link href="/login" className="block text-center text-sm text-muted hover:text-coral">Back to Sign In</Link>
        </form>
      )}
    </AuthLayout>
  );
}
