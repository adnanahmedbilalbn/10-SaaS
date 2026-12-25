"use client";

import Link from "next/link";
import { useState } from "react";

export function LandingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="glass-nav fixed left-0 right-0 top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-card bg-accent font-mono text-xs font-bold text-ember">
            CS
          </div>
          <span className="font-bold text-ink">ChurnSight AI</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <a href="#how-it-works" className="text-sm text-muted hover:text-ink">How it works</a>
          <a href="#integrations" className="text-sm text-muted hover:text-ink">Integrations</a>
          <a href="#pricing" className="text-sm text-muted hover:text-ink">Pricing</a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className="btn-ghost text-sm">Sign in</Link>
          <Link href="/signup" className="btn-primary text-sm">Start free trial</Link>
        </div>

        <button className="md:hidden text-ink" onClick={() => setOpen(!open)} aria-label="Menu">
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d={open ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-surface px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <a href="#how-it-works" className="text-sm text-muted">How it works</a>
            <a href="#pricing" className="text-sm text-muted">Pricing</a>
            <Link href="/login" className="btn-secondary text-sm">Sign in</Link>
            <Link href="/signup" className="btn-primary text-sm">Start free trial</Link>
          </div>
        </div>
      )}
    </header>
  );
}
