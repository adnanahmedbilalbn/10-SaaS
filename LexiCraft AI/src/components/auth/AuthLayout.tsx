"use client";

import Link from "next/link";
import { Scale } from "lucide-react";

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
    <div className="relative flex min-h-screen">
      <div className="hidden w-1/2 lg:block">
        <div className="relative h-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1200&q=80"
            alt="Law library"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-iron/90 to-iron/40" />
          <div className="absolute bottom-12 left-12 max-w-md">
            <Scale className="mb-4 h-10 w-10 text-gold" />
            <h2 className="font-serif text-3xl font-semibold text-parchment">
              Legal documents that don&apos;t cost legal fees.
            </h2>
            <p className="mt-3 text-muted">
              Join thousands of attorneys and businesses using LexiCraft AI.
            </p>
          </div>
        </div>
      </div>

      <div className="flex w-full flex-col justify-center px-8 py-12 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-2">
            <Scale className="h-6 w-6 text-gold" />
            <span className="font-serif text-lg font-semibold">LexiCraft</span>
          </Link>
          <h1 className="font-serif text-2xl font-semibold text-parchment">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
