"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";

function VerifyEmailInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }

    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((res) => {
        setStatus(res.ok ? "success" : "error");
        if (res.ok) setTimeout(() => router.push("/dashboard"), 2000);
      })
      .catch(() => setStatus("error"));
  }, [token, router]);

  return (
    <div className="text-center">
      {status === "loading" && <p className="text-muted">Verifying your email...</p>}
      {status === "success" && (
        <div className="space-y-4">
          <div className="rounded-card border border-signal/30 bg-signal/10 px-4 py-3 text-sm text-text">
            Email verified! Redirecting to dashboard...
          </div>
        </div>
      )}
      {status === "error" && (
        <div className="space-y-4">
          <div className="rounded-card border border-signal/30 bg-signal/10 px-4 py-3 text-sm text-signal">
            Invalid or expired verification link.
          </div>
          <Link href="/verify-pending" className="btn-secondary inline-block">Resend verification</Link>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthLayout title="Verify email" subtitle="Confirming your account">
      <Suspense fallback={<div className="text-muted">Loading...</div>}>
        <VerifyEmailInner />
      </Suspense>
    </AuthLayout>
  );
}
