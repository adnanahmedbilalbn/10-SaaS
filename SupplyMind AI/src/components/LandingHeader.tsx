import Link from "next/link";
import { Radar } from "lucide-react";

export function LandingHeader() {
  return (
    <header className="glass-nav fixed left-0 right-0 top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-card bg-neon/10">
            <Radar className="h-4 w-4 text-neon" />
            <span className="pulse-dot absolute -right-0.5 -top-0.5 h-1.5 w-1.5" />
          </div>
          <span className="font-display text-lg font-bold text-text">SupplyMind AI</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <a href="#how-it-works" className="text-sm text-muted transition-colors hover:text-neon">How It Works</a>
          <a href="#features" className="text-sm text-muted transition-colors hover:text-neon">Features</a>
          <a href="#pricing" className="text-sm text-muted transition-colors hover:text-neon">Pricing</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-ghost text-sm">Sign in</Link>
          <Link href="/signup" className="btn-primary text-sm">Start Monitoring</Link>
        </div>
      </div>
    </header>
  );
}
