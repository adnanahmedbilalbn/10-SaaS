"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Scale } from "lucide-react";

export function LandingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="glass-nav fixed left-0 right-0 top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <Scale className="h-7 w-7 text-gold" />
          <span className="font-serif text-xl font-semibold text-parchment">LexiCraft</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm text-muted transition-colors hover:text-gold">Features</a>
          <a href="#documents" className="text-sm text-muted transition-colors hover:text-gold">Documents</a>
          <a href="#pricing" className="text-sm text-muted transition-colors hover:text-gold">Pricing</a>
          <Link href="/login" className="text-sm text-muted transition-colors hover:text-gold">Sign in</Link>
          <Link href="/signup" className="btn-primary px-5 py-2.5 text-sm">Start free trial</Link>
        </nav>

        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="text-gold" /> : <Menu className="text-gold" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-iron px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-4">
            <a href="#features" className="text-muted" onClick={() => setOpen(false)}>Features</a>
            <a href="#documents" className="text-muted" onClick={() => setOpen(false)}>Documents</a>
            <a href="#pricing" className="text-muted" onClick={() => setOpen(false)}>Pricing</a>
            <Link href="/login" className="text-muted">Sign in</Link>
            <Link href="/signup" className="btn-primary text-center">Start free trial</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
