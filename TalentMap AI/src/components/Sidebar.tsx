"use client";

import Link from "next/link";
import type { SessionUser } from "@/types";
import {
  LayoutDashboard,
  Search,
  Kanban,
  BarChart3,
  CreditCard,
  Key,
  LogOut,
  Sparkles,
  Users,
} from "lucide-react";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/search/new", label: "New Search", icon: Search },
  { href: "/pipeline", label: "Pipeline", icon: Kanban },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings/integrations", label: "API Keys", icon: Key },
  { href: "/settings/billing", label: "Billing", icon: CreditCard },
];

const networkPreview = [
  { name: "Sarah K.", role: "VP Eng", match: 96 },
  { name: "Marcus L.", role: "Staff ML", match: 91 },
  { name: "Elena R.", role: "Head Product", match: 88 },
];

export function Sidebar({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/login");
  }

  return (
    <aside className="spatial-sidebar fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col">
      <div className="border-b border-border px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-citrus/30 bg-citrus/5">
            <Sparkles className="h-4 w-4 text-citrus" />
            <span className="pulse-dot absolute -right-0.5 -top-0.5" />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-text">TalentMap AI</div>
            <div className="text-[10px] text-muted">Executive Search</div>
          </div>
        </div>
      </div>

      <div className="border-b border-border px-4 py-3">
        <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted">
          <Users size={12} className="text-citrus" />
          Active Matches
        </div>
        <div className="space-y-2">
          {networkPreview.map((c) => (
            <div key={c.name} className="flex items-center justify-between rounded border border-border bg-slate px-2 py-1.5">
              <div>
                <div className="text-xs font-medium text-text">{c.name}</div>
                <div className="text-[9px] text-muted">{c.role}</div>
              </div>
              <span className="font-display text-xs font-bold text-citrus">{c.match}%</span>
            </div>
          ))}
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-card px-3 py-2.5 text-sm transition-colors ${
                active ? "nav-active" : "text-muted hover:bg-slate hover:text-text"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
        {pathname.startsWith("/search/") && pathname !== "/search/new" && (
          <Link href={pathname} className="nav-active flex items-center gap-3 rounded-card px-3 py-2.5 text-sm">
            <Search size={16} />
            Active Search
          </Link>
        )}
      </nav>

      <div className="border-t border-border p-4">
        {user && (
          <div className="mb-3 rounded-card border border-citrus/20 bg-slate p-3">
            <div className="text-sm font-medium text-text">{user.full_name}</div>
            <div className="truncate text-xs text-muted">{user.email}</div>
            {user.is_demo && (
              <span className="mt-1 inline-block rounded bg-citrus/10 px-2 py-0.5 text-[10px] text-citrus">
                DEMO
              </span>
            )}
          </div>
        )}
        <button
          onClick={handleLogout}
          className="btn-ghost w-full justify-start text-muted hover:text-citrus"
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  );
}
