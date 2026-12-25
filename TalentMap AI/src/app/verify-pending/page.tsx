import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Mail } from "lucide-react";

export default function VerifyPendingPage() {
  return (
    <AuthLayout title="Check your email" subtitle="We sent a verification link to your inbox">
      <div className="space-y-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-citrus/10">
          <Mail className="h-8 w-8 text-citrus" />
        </div>
        <p className="text-sm text-muted">
          Click the link in your email to verify your account. In development mode, check the server console for the verification link.
        </p>
        <Link href="/dashboard" className="btn-secondary inline-block">
          Continue to Dashboard
        </Link>
      </div>
    </AuthLayout>
  );
}
