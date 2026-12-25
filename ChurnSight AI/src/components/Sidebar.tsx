"use client";

import Link from "next/link";
import type { SessionUser } from "@/types";
import {
  LayoutDashboard,
  Link2,
  TrendingDown,
  Bell,
  CreditCard,
  Key,
  LogOut,
  Radio,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "War Room", icon: LayoutDashboard },
  { href: "/connect", label: "Connect Data", icon: Link2 },
  { href: "/forecast", label: "Forecast", icon: TrendingDown },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/settings/integrations", label: "API Keys", icon: Key },
  { href: "/settings/billing", label: "Billing", icon: CreditCard },
];

export function Sidebar({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/login");
  }

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col border-r border-accent/20 bg-surface">
      <div className="relative overflow-hidden border-b border-border px-5 py-5">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent" />
        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-card border border-accent/40 bg-accent/10 font-mono text-xs font-bold text-accent shadow-glow">
            CS
          </div>
          <div>
            <div className="font-display text-sm font-bold text-ink">ChurnSight AI</div>
            <div className="flex items-center gap-1 font-mono text-[10px] text-safe">
              <Radio size={8} className="animate-pulse" />
              WAR ROOM ACTIVE
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-card px-3 py-2.5 text-sm transition-all ${
                active ? "nav-active" : "text-muted hover:bg-ember hover:text-ink"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        {user && (
          <div className="mb-3 rounded-card border border-border bg-ember p-3">
            <div className="text-sm font-medium text-ink">{user.full_name}</div>
            <div className="truncate text-xs text-muted">{user.email}</div>
            {user.is_demo && (
              <span className="mt-2 inline-block rounded bg-accent/20 px-2 py-0.5 font-mono text-[10px] text-accent">
                DEMO MODE
              </span>
            )}
          </div>
        )}
        <button
          onClick={handleLogout}
          className="btn-ghost w-full justify-start text-muted hover:text-accent"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </aside>
  );
}
