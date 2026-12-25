import Link from "next/link";
import { Brain } from "lucide-react";

export function AuthLayout({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-1/2 overflow-hidden lg:block">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url(https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80)",
          }}
        />
        <div className="absolute inset-0 bg-abyss/85" />
        <div className="ocean-grid absolute inset-0 opacity-30" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link href="/" className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-coral" />
            <span className="text-xl font-bold text-text">ReviewIQ AI</span>
          </Link>
          <div>
            <h2 className="text-4xl font-bold leading-tight text-text">
              Your users are writing your next sprint.
              <span className="text-coral"> Are you reading?</span>
            </h2>
            <p className="mt-4 max-w-md text-muted">
              Turn app store reviews into actionable product intelligence with AI-powered clustering and trend analysis.
            </p>
            <div className="mt-8 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="pulse-dot" />
                <span className="text-xs text-coral">1,247 reviews analyzed today</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted">&copy; 2026 ReviewIQ AI. All rights reserved.</p>
        </div>
      </div>
      <div className="flex w-full flex-col justify-center bg-abyss px-8 py-12 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-coral" />
              <span className="font-bold text-text">ReviewIQ AI</span>
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-text">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
