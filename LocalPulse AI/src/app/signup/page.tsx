import { AuthLayout } from "@/components/auth/AuthLayout";
import { SignupForm } from "@/components/auth/SignupForm";

export default function SignupPage() {
  return (
    <AuthLayout title="Start your free trial" subtitle="One location free — no card required">
      <SignupForm />
    </AuthLayout>
  );
}
