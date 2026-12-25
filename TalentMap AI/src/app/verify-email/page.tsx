"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";

function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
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
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) {
          setStatus("success");
          setTimeout(() => router.push(d.redirect || "/dashboard"), 2000);
        } else {
          setStatus("error");
        }
      })
      .catch(() => setStatus("error"));
  }, [token, router]);

  return (
    <div className="text-center">
      {status === "loading" && <p className="text-muted">Verifying your email...</p>}
      {status === "success" && (
        <div>
          <p className="text-citrus">Email verified! Redirecting to dashboard...</p>
        </div>
      )}
      {status === "error" && (
        <div>
          <p className="text-citrus">Invalid or expired verification link.</p>
          <Link href="/login" className="btn-secondary mt-4 inline-block">Sign In</Link>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthLayout title="Verify email" subtitle="Confirming your account">
      <Suspense fallback={<div className="text-muted">Loading...</div>}>
        <VerifyForm />
      </Suspense>
    </AuthLayout>
  );
}
