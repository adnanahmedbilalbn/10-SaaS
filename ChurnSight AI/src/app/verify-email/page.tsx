"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { CheckCircle, Loader2 } from "lucide-react";

function VerifyContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }
    fetch(`/api/auth/verify-email?token=${token}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.message) {
          setStatus("success");
          setTimeout(() => router.push("/dashboard"), 2000);
        } else setStatus("error");
      })
      .catch(() => setStatus("error"));
  }, [token, router]);

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center gap-4 py-8">
        <Loader2 className="animate-spin text-accent" size={32} />
        <p className="text-sm text-muted">Verifying your email...</p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <CheckCircle className="text-safe" size={48} />
        <p className="text-ink">Email verified! Redirecting to dashboard...</p>
      </div>
    );
  }

  return (
    <div className="text-center">
      <p className="text-accent">Verification link expired or invalid.</p>
      <Link href="/login" className="btn-secondary mt-4 inline-block">Back to sign in</Link>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthLayout title="Verify email" subtitle="Confirming your account">
      <Suspense><VerifyContent /></Suspense>
    </AuthLayout>
  );
}
