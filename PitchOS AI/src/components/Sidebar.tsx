"use client";

import Link from "next/link";
import type { SessionUser } from "@/types";
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  Users,
  Mail,
  Presentation,
  HelpCircle,
  CreditCard,
  Key,
  LogOut,
  Rocket,
} from "lucide-react";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/intake", label: "Company Intake", icon: FileText },
  { href: "/narrative", label: "Narrative", icon: BookOpen },
  { href: "/investors", label: "Investor Matching", icon: Users },
  { href: "/outreach", label: "Outreach Hub", icon: Mail },
  { href: "/deck", label: "Pitch Deck", icon: Presentation },
  { href: "/qa", label: "Q&A Prep", icon: HelpCircle },
  { href: "/settings/integrations", label: "API Keys", icon: Key },
  { href: "/settings/billing", label: "Billing", icon: CreditCard },
];

export function Sidebar({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/login");
  }

  return (
    <aside className="sidebar-aurora fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col">
      <div className="relative border-b border-border px-5 py-5">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-signal/50 to-transparent" />
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-card bg-signal/10">
            <Rocket className="h-5 w-5 text-signal" />
            <span className="pulse-dot absolute -right-0.5 -top-0.5" />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-text">PitchOS</div>
            <div className="text-[10px] text-signal/70">Fundraising OS</div>
          </div>
        </div>
      </div>

      <div className="border-b border-border px-4 py-3">
        <div className="flex items-center gap-2 rounded-card bg-signal/5 px-3 py-2">
          <span className="pulse-dot" />
          <span className="font-display text-[10px] uppercase tracking-wider text-signal">Fundraise Mode</span>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-card px-3 py-2.5 text-sm transition-all ${
                active ? "nav-active" : "text-muted hover:bg-raised hover:text-text"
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
          <div className="layer-card mb-3 !p-3">
            <div className="text-sm font-medium text-text">{user.full_name}</div>
            <div className="truncate text-xs text-muted">{user.email}</div>
            {user.is_demo && (
              <span className="mt-2 inline-block rounded-full bg-signal/10 px-2 py-0.5 text-[10px] text-signal">
                DEMO
              </span>
            )}
          </div>
        )}
        <button onClick={handleLogout} className="btn-ghost w-full justify-start">
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  );
}
