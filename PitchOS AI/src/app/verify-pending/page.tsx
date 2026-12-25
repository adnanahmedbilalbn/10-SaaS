"use client";

import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Mail } from "lucide-react";

export default function VerifyPendingPage() {
  return (
    <AuthLayout title="Check your email" subtitle="We sent a verification link to your inbox">
      <div className="space-y-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-signal/10">
          <Mail className="h-8 w-8 text-signal" />
        </div>
        <p className="text-sm text-muted">
          Click the link in your email to verify your account. Check spam if you don&apos;t see it.
        </p>
        <p className="text-xs text-muted">
          In development mode, check the server console for the verification link.
        </p>
        <Link href="/dashboard" className="btn-primary inline-block">
          Continue to Dashboard
        </Link>
      </div>
    </AuthLayout>
  );
}
