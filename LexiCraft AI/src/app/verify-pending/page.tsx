"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Loader2 } from "lucide-react";

export default function VerifyPendingPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function resend() {
    setLoading(true);
    const me = await fetch("/api/auth/me").then((r) => r.json());
    if (me.user?.email) {
      await fetch("/api/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: me.user.email }) });
    }
    setSent(true);
    setLoading(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-iron px-6">
      <div className="card max-w-md p-8 text-center">
        <Mail className="mx-auto text-gold" size={48} />
        <h1 className="mt-4 font-serif text-2xl text-parchment">Check your email</h1>
        <p className="mt-3 text-sm text-muted">
          We sent a verification link to your email address. Click the link to activate your account and access LexiCraft.
        </p>
        <div className="disclaimer-banner mt-6 text-left">
          In development mode without Resend configured, check your terminal console for the verification link.
        </div>
        <button onClick={resend} disabled={loading || sent} className="btn-secondary mt-6 w-full">
          {loading ? <Loader2 className="animate-spin" size={18} /> : sent ? "Link sent!" : "Resend verification email"}
        </button>
        <Link href="/dashboard" className="btn-ghost mt-3 block text-sm">
          Continue to dashboard (limited access)
        </Link>
      </div>
    </div>
  );
}
