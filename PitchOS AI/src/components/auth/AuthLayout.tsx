"use client";

import Link from "next/link";

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-surface p-12 lg:flex">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-card bg-signal/10">
              <span className="font-display text-xl font-bold text-signal">P</span>
            </div>
            <span className="font-display text-xl font-bold text-text">PitchOS</span>
          </Link>
        </div>
        <div>
          <h2 className="font-display text-3xl font-bold text-text">
            Fundraise like you&apos;ve done it before.
          </h2>
          <p className="mt-4 text-muted">
            The complete operating system for fundraising founders.
          </p>
        </div>
        <div
          className="h-48 rounded-card bg-cover bg-center opacity-40"
          style={{ backgroundImage: "url(https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&q=80)" }}
        />
      </div>
      <div className="flex w-full flex-col justify-center px-8 py-12 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="font-display text-xl font-bold text-signal">PitchOS</Link>
          </div>
          <h1 className="font-display text-2xl font-bold text-text">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
