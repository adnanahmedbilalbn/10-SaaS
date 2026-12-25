"use client";

import { useCallback, useEffect, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Login failed");
      setLoading(false);
      return;
    }

    window.location.assign(data.redirect || redirect);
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
        <div className="rounded-card border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input-field"
          placeholder="you@yourbusiness.com"
          required
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-muted">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-field"
          placeholder="••••••••"
          required
        />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Signing in..." : "Sign In"}
      </button>
      <button type="button" onClick={handleDemo} disabled={loading || demoLoading} className="btn-ghost w-full border border-border">
        {demoLoading ? "Starting demo..." : "Try Demo Account"}
      </button>
      <p className="text-center text-sm text-muted">
        No account?{" "}
        <Link href="/signup" className="text-amber hover:underline">Sign up free</Link>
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
