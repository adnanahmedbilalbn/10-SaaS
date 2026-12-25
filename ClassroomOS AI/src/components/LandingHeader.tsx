"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function LandingHeader() {
  return (
    <header className="glass-nav fixed left-0 right-0 top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-card bg-sage/10">
            <GraduationCap className="h-5 w-5 text-sage" />
          </div>
          <span className="text-lg font-bold text-text">
            Classroom<span className="text-sage">OS</span> AI
          </span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <Link href="#how-it-works" className="text-sm text-muted hover:text-text">How It Works</Link>
          <Link href="#features" className="text-sm text-muted hover:text-text">Features</Link>
          <Link href="#users" className="text-sm text-muted hover:text-text">Who It&apos;s For</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-ghost hidden sm:inline-flex">Sign In</Link>
          <Link href="/signup" className="btn-primary text-sm">Get Started</Link>
        </div>
      </div>
    </header>
  );
}
