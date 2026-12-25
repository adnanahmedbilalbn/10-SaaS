"use client";

import Link from "next/link";
import type { SessionUser } from "@/types";
import {
  LayoutDashboard,
  MessageSquare,
  Tags,
  Reply,
  Map,
  Link2,
  CreditCard,
  Key,
  LogOut,
  Brain,
  BarChart3,
  Activity,
} from "lucide-react";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Analytics Hub", icon: LayoutDashboard },
  { href: "/connect", label: "Data Sources", icon: Link2 },
  { href: "/reviews", label: "Review Stream", icon: MessageSquare },
  { href: "/topics", label: "Topic Clusters", icon: Tags },
  { href: "/responses", label: "AI Responses", icon: Reply },
  { href: "/roadmap", label: "Roadmap Export", icon: Map },
  { href: "/settings/integrations", label: "API Keys", icon: Key },
  { href: "/settings/billing", label: "Billing", icon: CreditCard },
];

const sentimentSnapshot = [
  { label: "Positive", value: 62, color: "bg-positive" },
  { label: "Negative", value: 15, color: "bg-coral" },
];

export function Sidebar({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/login");
  }

  return (
    <aside className="analytics-sidebar fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col">
      <div className="border-b border-border px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-card bg-coral/10">
            <Brain className="h-5 w-5 text-coral" />
            <span className="pulse-dot absolute -right-0.5 -top-0.5" />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-text">ReviewIQ AI</div>
            <div className="flex items-center gap-1 text-[10px] text-positive">
              <Activity size={10} /> Live Analysis
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-border px-4 py-3">
        <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-widest text-muted">
          <span>Sentiment Pulse</span>
          <BarChart3 size={12} className="text-coral" />
        </div>
        <div className="flex gap-3">
          {sentimentSnapshot.map((s) => (
            <div key={s.label} className="flex-1">
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-raised">
                <div className={`${s.color} h-full rounded-full`} style={{ width: `${s.value}%` }} />
              </div>
              <div className="mt-1 flex justify-between text-[9px] text-muted">
                <span>{s.label}</span>
                <span className="text-text">{s.value}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        <div className="mb-2 px-3 text-[10px] uppercase tracking-widest text-muted">Navigation</div>
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-card px-3 py-2.5 text-sm transition-colors ${
                active ? "nav-active" : "text-muted hover:bg-abyss hover:text-text"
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
          <div className="mb-3 rounded-card border border-border bg-abyss p-3">
            <div className="text-sm font-medium text-text">{user.full_name}</div>
            <div className="truncate text-xs text-muted">{user.email}</div>
            {user.is_demo && (
              <span className="mt-1 inline-block rounded bg-coral/10 px-2 py-0.5 text-[10px] text-coral">
                DEMO
              </span>
            )}
          </div>
        )}
        <button
          onClick={handleLogout}
          className="btn-ghost w-full justify-start text-muted hover:text-coral"
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  );
}
