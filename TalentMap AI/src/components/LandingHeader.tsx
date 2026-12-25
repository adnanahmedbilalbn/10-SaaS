"use client";

import Link from "next/link";
import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";

export function LandingHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed left-0 right-0 top-0 z-50 transition-all ${scrolled ? "glass-nav py-3" : "bg-transparent py-5"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-card bg-citrus/10">
            <MapPin className="h-5 w-5 text-citrus" />
            <span className="pulse-dot absolute -right-0.5 -top-0.5" />
          </div>
          <span className="heading-display text-lg font-bold text-text">TalentMap AI</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <a href="#how-it-works" className="text-sm text-muted transition-colors hover:text-text">How It Works</a>
          <a href="#features" className="text-sm text-muted transition-colors hover:text-text">Features</a>
          <a href="#pricing" className="text-sm text-muted transition-colors hover:text-text">Pricing</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-ghost hidden sm:inline-flex">Sign In</Link>
          <Link href="/signup" className="btn-primary text-sm">Start Free Trial</Link>
        </div>
      </div>
    </header>
  );
}
