"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    if (!token) { setStatus("error"); return; }
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    }).then((r) => setStatus(r.ok ? "success" : "error"));
  }, [token]);

  if (status === "loading") return <p className="text-muted">Verifying your email...</p>;
  if (status === "error") return (
    <div className="space-y-4">
      <p className="text-risk-high">Verification failed or link expired.</p>
      <Link href="/verify-pending" className="btn-secondary block text-center">Resend verification</Link>
    </div>
  );
  return (
    <div className="space-y-4">
      <div className="rounded-card border border-neon/30 bg-neon/5 px-4 py-3 text-sm text-neon">Email verified successfully!</div>
      <button onClick={() => router.push("/dashboard")} className="btn-primary w-full">Go to Dashboard</button>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthLayout title="Verify email" subtitle="Confirming your email address">
      <Suspense fallback={<div className="text-muted">Loading...</div>}>
        <VerifyContent />
      </Suspense>
    </AuthLayout>
  );
}
