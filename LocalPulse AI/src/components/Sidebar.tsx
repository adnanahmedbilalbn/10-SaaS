"use client";

import Link from "next/link";
import type { SessionUser } from "@/types";
import {
  LayoutDashboard,
  MessageSquare,
  Calendar,
  Map,
  Megaphone,
  Settings,
  LogOut,
  MapPin,
  Star,
  CreditCard,
} from "lucide-react";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Daily Briefing", icon: LayoutDashboard },
  { href: "/reviews", label: "Reviews Hub", icon: MessageSquare },
  { href: "/content", label: "Content Studio", icon: Calendar },
  { href: "/intelligence", label: "Local Intelligence", icon: Map },
  { href: "/campaigns", label: "Campaign Builder", icon: Megaphone },
  { href: "/settings/billing", label: "Billing", icon: CreditCard },
  { href: "/setup", label: "Business Setup", icon: Settings },
];

export function Sidebar({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/");
  }

  return (
    <aside className="sidebar-community fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col">
      <div className="border-b border-border px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-card bg-gradient-to-br from-amber/20 to-amber/5">
            <MapPin className="h-5 w-5 text-amber" />
            <span className="pulse-dot absolute -right-0.5 -top-0.5" />
          </div>
          <div>
            <div className="font-display text-base font-bold text-text">LocalPulse</div>
            <div className="text-[10px] text-amber/70">Your neighborhood HQ</div>
          </div>
        </div>
      </div>

      {user && (
        <div className="border-b border-border px-4 py-4">
          <div className="business-card !p-3">
            <div className="flex items-center gap-2">
              <Star className="h-3 w-3 fill-amber text-amber" />
              <div className="font-display text-sm font-semibold text-text">{user.business_name}</div>
            </div>
            <div className="mt-1 text-[11px] text-muted">{user.business_type} · {user.city}</div>
          </div>
        </div>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-card px-3 py-2.5 text-sm transition-all ${
                active ? "nav-active" : "text-muted hover:bg-surface/50 hover:text-text"
              }`}
            >
              <Icon size={17} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        {user && (
          <div className="mb-3 truncate">
            <div className="text-sm font-medium text-text">{user.full_name}</div>
            <div className="truncate text-xs text-muted">{user.email}</div>
          </div>
        )}
        <button onClick={handleLogout} className="btn-ghost w-full justify-start">
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  );
}
