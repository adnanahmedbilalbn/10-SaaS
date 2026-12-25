import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Mail } from "lucide-react";

export default function VerifyPendingPage() {
  return (
    <AuthLayout title="Check your email" subtitle="We sent a verification link to your inbox">
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/10">
          <Mail className="text-accent" size={32} />
        </div>
        <p className="text-sm text-muted">
          Click the link in your email to verify your account. Check spam if you don&apos;t see it within a few minutes.
        </p>
        <p className="font-mono text-xs text-muted">
          Dev mode: check server console for verification link
        </p>
        <Link href="/login" className="btn-secondary mt-4">Back to sign in</Link>
      </div>
    </AuthLayout>
  );
}
