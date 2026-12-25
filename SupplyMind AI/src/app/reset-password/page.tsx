"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";

function ResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Reset failed");
      setLoading(false);
      return;
    }
    router.push("/login");
  }

  if (!token) {
    return <p className="text-risk-high">Invalid reset link.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="rounded-card border border-risk-high/30 bg-risk-high/10 px-4 py-3 text-sm text-risk-high">{error}</div>}
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" placeholder="New password (min 8 chars)" minLength={8} required />
      <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? "Resetting..." : "Reset Password"}</button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout title="Set new password" subtitle="Choose a strong password for your account">
      <Suspense fallback={<div className="text-muted">Loading...</div>}>
        <ResetForm />
      </Suspense>
      <Link href="/login" className="mt-4 block text-center text-sm text-muted hover:text-neon">Back to Sign In</Link>
    </AuthLayout>
  );
}
