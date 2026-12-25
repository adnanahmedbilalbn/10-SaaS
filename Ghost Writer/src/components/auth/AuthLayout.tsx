"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { FloatingIcons } from "@/components/FloatingIcons";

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
    <div className="relative flex min-h-screen bg-canvas">
      {/* Left panel — brand */}
      <div className="relative hidden w-1/2 overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12">
        <FloatingIcons />
        <div className="relative z-10">
          <Logo />
        </div>
        <div className="relative z-10 animate-fade-up">
          <h2 className="mb-4 font-display text-4xl leading-tight text-ink">
            Write in your voice.<br />
            <span className="italic text-accent">Publish on autopilot.</span>
          </h2>
          <p className="max-w-md text-muted">
            GhostWriter learns how you think, then drafts content that sounds like you — not like AI.
          </p>
        </div>
        <p className="relative z-10 text-sm text-subtle">© 2026 GhostWriter AI</p>
      </div>

      {/* Right panel — form */}
      <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-1/2 lg:px-16">
        <div className="mb-8 lg:hidden">
          <Logo />
        </div>
        <div className="animate-scale-in mx-auto w-full max-w-md">
          <h1 className="mb-2 font-display text-3xl text-ink">{title}</h1>
          <p className="mb-8 text-muted">{subtitle}</p>
          {children}
        </div>
        <p className="animate-fade-in animate-delay-300 mx-auto mt-8 max-w-md text-center text-sm text-subtle">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
