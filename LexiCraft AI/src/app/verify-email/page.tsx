"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, CheckCircle } from "lucide-react";

function VerifyContent() {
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
      .then((res) => res.json())
      .then((data) => {
        if (data.message) {
          setStatus("success");
          setTimeout(() => router.push(data.redirect || "/dashboard"), 2000);
        } else {
          setStatus("error");
        }
      })
      .catch(() => setStatus("error"));
  }, [token, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-iron px-6">
      <div className="card max-w-md p-8 text-center">
        {status === "loading" && (
          <>
            <Loader2 className="mx-auto animate-spin text-gold" size={40} />
            <p className="mt-4 text-muted">Verifying your email...</p>
          </>
        )}
        {status === "success" && (
          <>
            <CheckCircle className="mx-auto text-gold" size={40} />
            <h1 className="mt-4 font-serif text-xl text-parchment">Email verified!</h1>
            <p className="mt-2 text-sm text-muted">Redirecting to your dashboard...</p>
          </>
        )}
        {status === "error" && (
          <>
            <h1 className="font-serif text-xl text-parchment">Verification failed</h1>
            <p className="mt-2 text-sm text-muted">This link may have expired.</p>
            <Link href="/verify-pending" className="btn-primary mt-4 inline-block">Resend verification</Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyContent />
    </Suspense>
  );
}
