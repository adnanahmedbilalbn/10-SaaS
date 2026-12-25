import Link from "next/link";
import { MapPin } from "lucide-react";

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
            backgroundImage: "url(https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&q=80)",
          }}
        />
        <div className="absolute inset-0 bg-slate/90" />
        <div className="slate-grid absolute inset-0 opacity-30" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link href="/" className="flex items-center gap-2">
            <MapPin className="h-6 w-6 text-citrus" />
            <span className="heading-display text-xl font-bold text-text">TalentMap AI</span>
          </Link>
          <div>
            <h2 className="heading-display text-4xl font-bold leading-tight text-text">
              Stop searching.
              <span className="text-citrus"> Start finding.</span>
            </h2>
            <p className="mt-4 max-w-md text-muted">
              Find the exact people your company needs before they&apos;re on the market — using public signals from GitHub, LinkedIn, and academic databases.
            </p>
            <div className="mt-8 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="pulse-dot" />
                <span className="text-xs text-citrus">22% average reply rate vs 3% industry average</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-muted">&copy; 2026 TalentMap AI. All rights reserved.</p>
        </div>
      </div>
      <div className="flex w-full flex-col justify-center bg-slate px-8 py-12 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-citrus" />
              <span className="font-bold text-text">TalentMap AI</span>
            </Link>
          </div>
          <h1 className="heading-display text-3xl font-bold text-text">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
