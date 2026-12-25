"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";

function ResetPasswordInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords don't match");
      return;
    }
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
    return (
      <div className="rounded-card border border-signal/30 bg-signal/10 px-4 py-3 text-sm text-signal">
        Invalid reset link. <Link href="/forgot-password" className="underline">Request a new one</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-card border border-signal/30 bg-signal/10 px-4 py-3 text-sm text-signal">{error}</div>
      )}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted">New Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-field"
          minLength={8}
          required
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted">Confirm Password</label>
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="input-field"
          minLength={8}
          required
        />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Resetting..." : "Reset Password"}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout title="Set new password" subtitle="Choose a strong password">
      <Suspense fallback={<div className="text-muted">Loading...</div>}>
        <ResetPasswordInner />
      </Suspense>
    </AuthLayout>
  );
}
