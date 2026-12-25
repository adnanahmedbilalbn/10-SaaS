"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export function LandingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="glass-nav fixed left-0 right-0 top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-card bg-signal/10">
            <span className="font-display text-lg font-bold text-signal">P</span>
          </div>
          <span className="font-display text-lg font-bold text-text">PitchOS</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm text-muted transition-colors hover:text-text">Features</a>
          <a href="#how-it-works" className="text-sm text-muted transition-colors hover:text-text">How It Works</a>
          <a href="#pricing" className="text-sm text-muted transition-colors hover:text-text">Pricing</a>
          <Link href="/login" className="text-sm text-muted transition-colors hover:text-text">Sign In</Link>
          <Link href="/signup" className="btn-primary text-sm py-2 px-4">Get Started</Link>
        </nav>

        <button className="md:hidden text-text" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-obsidian px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-4">
            <a href="#features" className="text-sm text-muted" onClick={() => setOpen(false)}>Features</a>
            <a href="#how-it-works" className="text-sm text-muted" onClick={() => setOpen(false)}>How It Works</a>
            <a href="#pricing" className="text-sm text-muted" onClick={() => setOpen(false)}>Pricing</a>
            <Link href="/login" className="text-sm text-muted">Sign In</Link>
            <Link href="/signup" className="btn-primary text-center">Get Started</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
