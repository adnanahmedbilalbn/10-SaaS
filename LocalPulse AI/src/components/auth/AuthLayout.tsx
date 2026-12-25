"use client";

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
    <div className="flex min-h-screen bg-dusk">
      <div className="relative hidden w-1/2 overflow-hidden lg:block">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url(https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80)",
          }}
        />
        <div className="absolute inset-0 bg-dusk/90" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link href="/" className="flex items-center gap-2">
            <MapPin className="h-6 w-6 text-amber" />
            <span className="font-display text-xl font-bold text-text">LocalPulse AI</span>
          </Link>
          <div>
            <h2 className="font-display text-4xl font-bold leading-tight text-text">
              Your neighborhood.
              <span className="text-amber"> Your growth engine.</span>
            </h2>
            <p className="mt-4 max-w-md text-muted">
              Reviews, local SEO, content, and campaigns — all from one dashboard built for local businesses.
            </p>
          </div>
          <p className="text-xs text-muted">&copy; 2026 LocalPulse AI</p>
        </div>
      </div>
      <div className="flex w-full flex-col justify-center px-8 py-12 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-amber" />
              <span className="font-display font-bold text-text">LocalPulse AI</span>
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
