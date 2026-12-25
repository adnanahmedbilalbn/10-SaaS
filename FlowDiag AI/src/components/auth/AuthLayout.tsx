"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { BlueprintGrid, RotatingRings } from "@/components/BlueprintGrid";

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
    <div className="relative flex min-h-screen bg-navy">
      <div className="relative hidden w-1/2 overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12">
        <BlueprintGrid />
        <RotatingRings />
        <div className="relative z-10">
          <Logo />
        </div>
        <div className="relative z-10 animate-fade-up">
          <h2 className="mb-4 text-4xl font-bold leading-tight text-ink">
            From meeting to spec.<br />
            <span className="text-accent">In 10 minutes.</span>
          </h2>
          <p className="max-w-md text-muted">
            FlowDiag AI converts recordings into PRDs, flowcharts, and Jira tickets — automatically.
          </p>
        </div>
        <p className="relative z-10 font-mono text-sm text-muted">
          FlowDiag<span className="text-accent">.</span> — Engineering Blueprint Platform
        </p>
      </div>

      <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-1/2 lg:px-16">
        <div className="mb-8 lg:hidden">
          <Logo />
        </div>
        <div className="animate-scale-in mx-auto w-full max-w-md">
          <h1 className="mb-2 text-3xl font-bold text-ink">{title}</h1>
          <p className="mb-8 text-muted">{subtitle}</p>
          {children}
        </div>
        <p className="animate-fade-in animate-delay-300 mx-auto mt-8 max-w-md text-center text-sm text-muted">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
