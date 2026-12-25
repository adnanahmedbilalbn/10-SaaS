"use client";

import Link from "next/link";
import { MapPin, Menu, X } from "lucide-react";
import { useState } from "react";

export function LandingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="glass-nav fixed left-0 right-0 top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-card bg-amber/15">
            <MapPin className="h-5 w-5 text-amber" />
          </div>
          <span className="font-display text-lg font-semibold text-text">LocalPulse AI</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm text-muted hover:text-text">Features</a>
          <a href="#pricing" className="text-sm text-muted hover:text-text">Pricing</a>
          <a href="#who" className="text-sm text-muted hover:text-text">Who It&apos;s For</a>
          <Link href="/login" className="text-sm text-muted hover:text-text">Sign in</Link>
          <Link href="/signup" className="btn-primary py-2 text-sm">Start Free</Link>
        </nav>

        <button className="md:hidden text-text" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-dusk px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-4">
            <a href="#features" className="text-sm text-muted" onClick={() => setOpen(false)}>Features</a>
            <a href="#pricing" className="text-sm text-muted" onClick={() => setOpen(false)}>Pricing</a>
            <a href="#who" className="text-sm text-muted" onClick={() => setOpen(false)}>Who It&apos;s For</a>
            <Link href="/signup" className="btn-primary text-sm" onClick={() => setOpen(false)}>Start Free</Link>
            <Link href="/login" className="text-sm text-muted" onClick={() => setOpen(false)}>Sign in</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
