"use client";

import Link from "next/link";
import { Logo } from "./Logo";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export function LandingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="glass-nav fixed left-0 right-0 top-0 z-50">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm text-muted transition-colors hover:text-accent">
            Features
          </a>
          <a href="#how-it-works" className="text-sm text-muted transition-colors hover:text-accent">
            How it works
          </a>
          <a href="#integrations" className="text-sm text-muted transition-colors hover:text-accent">
            Integrations
          </a>
          <a href="#pricing" className="text-sm text-muted transition-colors hover:text-accent">
            Pricing
          </a>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className="btn-ghost text-sm">
            Sign in
          </Link>
          <Link href="/signup" className="btn-primary text-sm">
            Start for Free
          </Link>
        </div>
        <button
          className="flex h-9 w-9 items-center justify-center rounded-card border border-border text-muted md:hidden"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <div className="border-t border-border bg-navy px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            <a href="#features" className="text-sm text-muted" onClick={() => setOpen(false)}>Features</a>
            <a href="#how-it-works" className="text-sm text-muted" onClick={() => setOpen(false)}>How it works</a>
            <a href="#integrations" className="text-sm text-muted" onClick={() => setOpen(false)}>Integrations</a>
            <a href="#pricing" className="text-sm text-muted" onClick={() => setOpen(false)}>Pricing</a>
            <Link href="/signup" className="btn-primary mt-2 text-center text-sm" onClick={() => setOpen(false)}>
              Start for Free
            </Link>
            <Link href="/login" className="text-center text-sm text-muted" onClick={() => setOpen(false)}>
              Sign in
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
