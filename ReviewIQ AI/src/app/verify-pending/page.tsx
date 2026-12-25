import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Mail } from "lucide-react";

export default function VerifyPendingPage() {
  return (
    <AuthLayout title="Check your email" subtitle="We sent a verification link to your inbox">
      <div className="space-y-6 text-center">
        <Mail className="mx-auto h-12 w-12 text-coral" />
        <p className="text-sm text-muted">
          Click the link in your email to verify your account. The link expires in 24 hours.
          Check your spam folder if you don&apos;t see it.
        </p>
        <p className="text-xs text-muted">
          In development mode, check the server console for the verification link.
        </p>
        <Link href="/login" className="btn-secondary inline-block">Back to Sign In</Link>
      </div>
    </AuthLayout>
  );
}
