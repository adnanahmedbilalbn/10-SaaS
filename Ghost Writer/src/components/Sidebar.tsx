"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import {
  LayoutDashboard,
  PenLine,
  Mic2,
  BarChart3,
  Key,
  CreditCard,
  LogOut,
} from "lucide-react";
import type { SessionUser } from "@/types";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/editor/post-1", label: "Editor", icon: PenLine },
  { href: "/voice", label: "Voice Profile", icon: Mic2 },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

const settingsItems = [
  { href: "/settings/integrations", label: "Integrations", icon: Key },
  { href: "/settings/billing", label: "Billing", icon: CreditCard },
];

export function Sidebar({ user }: { user?: SessionUser | null }) {
  const pathname = usePathname();

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/login");
  };

  return (
    <aside className="editorial-sidebar fixed left-0 top-0 z-40 flex h-screen w-[220px] flex-col">
      <div className="border-b border-line/40 px-6 py-6">
        <Logo />
        <p className="mt-3 font-display text-xs italic text-subtle">Your voice, amplified</p>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-4 py-4">
        <p className="mb-3 px-3 font-display text-[11px] italic text-subtle">Navigate</p>
        {navItems.map((item) => {
          const segment = item.href.split("/")[1];
          const isActive =
            pathname === item.href ||
            (segment !== "dashboard" && pathname.startsWith(`/${segment}`));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
                isActive ? "editorial-nav-active font-medium" : "text-muted hover:bg-card/60 hover:text-ink"
              }`}
            >
              <Icon size={16} className={isActive ? "text-accent" : "opacity-70"} />
              <span className={isActive ? "font-display" : ""}>{item.label}</span>
            </Link>
          );
        })}

        <p className="mb-3 mt-8 px-3 font-display text-[11px] italic text-subtle">Settings</p>
        {settingsItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
                isActive ? "editorial-nav-active font-medium" : "text-muted hover:bg-card/60 hover:text-ink"
              }`}
            >
              <Icon size={16} className={isActive ? "text-accent" : "opacity-70"} />
              <span className={isActive ? "font-display" : ""}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line/40 p-4">
        {user && (
          <div className="glass-card mb-3 px-3 py-3">
            <p className="truncate font-display text-sm text-ink">{user.full_name || "User"}</p>
            <p className="truncate text-[11px] text-subtle">{user.email}</p>
            {user.is_demo && (
              <span className="mt-1 inline-block font-display text-[10px] italic text-accent">Demo account</span>
            )}
          </div>
        )}
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition-all hover:bg-card/60 hover:text-ink"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  );
}

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line/40 bg-canvas/80 px-8 backdrop-blur-xl">
      <div>
        <h1 className="font-display text-xl text-ink">{title}</h1>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
    </header>
  );
}
