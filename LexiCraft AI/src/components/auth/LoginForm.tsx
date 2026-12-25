"use client";

import { useCallback, useEffect, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  finishDemoLogin,
  shouldAutoStartDemo,
  startDemoLogin,
} from "@/lib/auth/demo-login";

function LoginFormInner() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const autoDemoStarted = useRef(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      window.location.assign(data.redirect || redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  const handleDemo = useCallback(async () => {
    setDemoLoading(true);
    setError("");
    const result = await startDemoLogin();
    if (!result.ok) {
      setError(result.error);
      setDemoLoading(false);
      return;
    }
    finishDemoLogin(redirect || result.redirect);
  }, [redirect]);

  useEffect(() => {
    if (autoDemoStarted.current || !shouldAutoStartDemo(searchParams)) return;
    autoDemoStarted.current = true;
    void handleDemo();
  }, [searchParams, handleDemo]);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-card border border-gold/50 bg-gold/10 px-4 py-3 text-sm text-gold">
          {error}
        </div>
      )}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted">Email</label>
        <input
          type="email"
          className="input-field"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@lawfirm.com"
          required
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted">Password</label>
        <input
          type="password"
          className="input-field"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />
      </div>
      <div className="flex justify-end">
        <Link href="/forgot-password" className="text-xs text-gold hover:underline">
          Forgot password?
        </Link>
      </div>
      <button type="submit" disabled={loading || demoLoading} className="btn-primary w-full">
        {loading ? <Loader2 className="animate-spin" size={18} /> : "Sign in"}
      </button>
      <button type="button" onClick={handleDemo} disabled={loading || demoLoading} className="btn-secondary w-full">
        {demoLoading ? <Loader2 className="animate-spin" size={18} /> : "Try demo dashboard"}
      </button>
      <p className="text-center text-sm text-muted">
        No account?{" "}
        <Link href="/signup" className="text-gold hover:underline">
          Sign up free
        </Link>
      </p>
    </form>
  );
}

export function LoginForm() {
  return (
    <Suspense fallback={<div className="text-muted">Loading...</div>}>
      <LoginFormInner />
    </Suspense>
  );
}
