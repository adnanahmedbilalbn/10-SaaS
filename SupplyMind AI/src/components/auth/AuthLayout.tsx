import Link from "next/link";
import { Radar } from "lucide-react";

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
            backgroundImage: "url(https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&q=80)",
          }}
        />
        <div className="absolute inset-0 bg-navy/80" />
        <div className="cargo-grid absolute inset-0 opacity-30" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link href="/" className="flex items-center gap-2">
            <Radar className="h-6 w-6 text-neon" />
            <span className="font-display text-xl font-bold text-text">SupplyMind AI</span>
          </Link>
          <div>
            <h2 className="font-display text-4xl font-bold leading-tight text-text">
              Your suppliers are showing signs of failure.
              <span className="text-neon"> Are you watching?</span>
            </h2>
            <p className="mt-4 max-w-md text-muted">
              Supply chain risk intelligence for companies that don&apos;t have a risk team.
            </p>
            <div className="mt-8 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="pulse-dot" />
                <span className="text-xs text-neon">47 events monitored today</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted">© 2026 SupplyMind AI. All rights reserved.</p>
        </div>
      </div>
      <div className="flex w-full flex-col justify-center bg-navy px-8 py-12 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <Radar className="h-5 w-5 text-neon" />
              <span className="font-display font-bold text-text">SupplyMind AI</span>
            </Link>
          </div>
          <h1 className="font-display text-3xl font-bold text-text">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
