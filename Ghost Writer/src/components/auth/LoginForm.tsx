"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthLayout } from "./AuthLayout";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import {
  finishDemoLogin,
  shouldAutoStartDemo,
  startDemoLogin,
} from "@/lib/auth/demo-login";

export function LoginForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";
  const autoDemoStarted = useRef(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      window.location.assign(data.redirect || redirect);
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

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
    <AuthLayout title="Welcome back" subtitle="Sign in to your GhostWriter account">
      <form onSubmit={handleLogin} className="space-y-5">
        {error && (
          <div className="animate-slide-in rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm text-accent">
            {error}
          </div>
        )}

        <div className="animate-slide-in animate-delay-100">
          <label className="mb-2 block text-sm font-medium text-ink">Email</label>
          <input
            type="email"
            required
            className="input-field"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="animate-slide-in animate-delay-200">
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-ink">Password</label>
            <Link href="#" className="text-xs text-accent hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            required
            className="input-field"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={loading || demoLoading}
          className="btn-primary animate-slide-in animate-delay-300 w-full py-3.5"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <>Sign in <ArrowRight size={16} /></>}
        </button>
      </form>

      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-line" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-canvas px-3 text-subtle">or</span>
        </div>
      </div>

      <button
        onClick={handleDemo}
        disabled={demoLoading || loading}
        className="btn-secondary animate-fade-in animate-delay-400 w-full py-3.5"
      >
        {demoLoading ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <>
            <Sparkles size={16} />
            Try live demo with sample data
          </>
        )}
      </button>

      <p className="mt-8 text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-accent hover:underline">
          Sign up free
        </Link>
      </p>
    </AuthLayout>
  );
}
