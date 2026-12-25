import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-chalkboard chalkboard-grid px-6">
      <div className="card w-full max-w-md p-8">
        <LoginForm />
      </div>
    </div>
  );
}
