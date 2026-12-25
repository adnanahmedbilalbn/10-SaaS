"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";
import { finishDemoLogin, shouldAutoStartDemo, startDemoLogin } from "@/lib/auth/demo-login";
import { Loader2 } from "lucide-react";

function DemoButton() {
  const searchParams = useSearchParams();
  const autoStarted = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const tryDemo = useCallback(async () => {
    setLoading(true);
    setError("");
    const result = await startDemoLogin();
    if (!result.ok) {
      setError(result.error);
      setLoading(false);
      return;
    }
    finishDemoLogin(result.redirect);
  }, []);

  useEffect(() => {
    if (autoStarted.current || !shouldAutoStartDemo(searchParams)) return;
    autoStarted.current = true;
    void tryDemo();
  }, [searchParams, tryDemo]);

  return (
    <>
      {error && (
        <div className="mt-4 rounded-card border border-accent/50 bg-accent/10 px-4 py-3 text-sm text-accent">
          {error}
        </div>
      )}
      <button type="button" onClick={tryDemo} disabled={loading} className="btn-secondary mt-4 w-full text-sm">
        {loading ? <Loader2 className="mx-auto animate-spin" size={18} /> : "Try demo dashboard"}
      </button>
    </>
  );
}

export default function LoginPage() {
  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your ChurnSight war room">
      <Suspense>
        <LoginForm />
      </Suspense>
      <Suspense>
        <DemoButton />
      </Suspense>
    </AuthLayout>
  );
}
