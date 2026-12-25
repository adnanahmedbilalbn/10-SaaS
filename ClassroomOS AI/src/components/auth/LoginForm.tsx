"use client";

import { useCallback, useEffect, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { GraduationCap } from "lucide-react";
import {
  finishDemoLogin,
  shouldAutoStartDemo,
  startDemoLogin,
} from "@/lib/auth/demo-login";

function LoginFormInner() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"teacher" | "student">("teacher");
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
      body: JSON.stringify({ email, password, role }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Login failed");
      setLoading(false);
      return;
    }

    window.location.assign(redirect || data.redirect);
  }

  const handleDemo = useCallback(
    async (demoRole: "teacher" | "student") => {
      setDemoLoading(true);
      setError("");
      const result = await startDemoLogin({ role: demoRole });
      if (!result.ok) {
        setError(result.error);
        setDemoLoading(false);
        return;
      }
      finishDemoLogin(redirect || result.redirect);
    },
    [redirect]
  );

  useEffect(() => {
    if (autoDemoStarted.current || !shouldAutoStartDemo(searchParams)) return;
    autoDemoStarted.current = true;
    const roleParam = searchParams.get("role");
    const demoRole = roleParam === "student" ? "student" : "teacher";
    void handleDemo(demoRole);
  }, [searchParams, handleDemo]);

  return (
    <div>
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-card bg-sage/10">
          <GraduationCap className="h-6 w-6 text-sage" />
        </div>
        <h1 className="text-2xl font-bold text-text">Welcome back</h1>
        <p className="mt-1 text-sm text-muted">Sign in to ClassroomOS AI</p>
      </div>

      <div className="mb-4 flex rounded-card border border-border bg-surface p-1">
        {(["teacher", "student"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={`flex-1 rounded-card py-2 text-sm font-semibold capitalize transition-colors ${
              role === r ? "bg-sage text-chalkboard" : "text-muted hover:text-text"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-card border border-attention/30 bg-attention/10 px-4 py-3 text-sm text-attention">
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
            placeholder={role === "teacher" ? "teacher@classroomos.edu" : "student@school.edu"}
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
          />
        </div>
        <button type="submit" disabled={loading || demoLoading} className="btn-primary w-full">
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="mt-4 space-y-2">
        <button
          type="button"
          onClick={() => handleDemo("teacher")}
          disabled={loading || demoLoading}
          className="btn-secondary w-full text-sm"
        >
          {demoLoading ? "Starting demo..." : "Try Teacher Demo"}
        </button>
        <button
          type="button"
          onClick={() => handleDemo("student")}
          disabled={loading || demoLoading}
          className="btn-secondary w-full text-sm"
        >
          {demoLoading ? "Starting demo..." : "Try Student Demo"}
        </button>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        No account?{" "}
        <Link href="/signup" className="text-sage hover:underline">Sign up</Link>
      </p>
    </div>
  );
}

export function LoginForm() {
  return (
    <Suspense fallback={<div className="text-muted">Loading...</div>}>
      <LoginFormInner />
    </Suspense>
  );
}
