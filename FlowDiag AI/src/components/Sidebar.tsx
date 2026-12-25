"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import {
  LayoutDashboard,
  Upload,
  FileText,
  GitBranch,
  Share2,
  CreditCard,
  LogOut,
} from "lucide-react";
import type { SessionUser } from "@/types";

const navItems = [
  { href: "/dashboard", label: "dashboard", icon: LayoutDashboard },
  { href: "/upload", label: "new_project", icon: Upload },
];

const settingsItems = [
  { href: "/settings/billing", label: "billing", icon: CreditCard },
];

export function Sidebar({ user }: { user?: SessionUser | null }) {
  const pathname = usePathname();

  const projectMatch = pathname.match(/\/project\/([^/]+)/);
  const activeProjectId = projectMatch?.[1];

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/login");
  };

  return (
    <aside className="terminal-sidebar fixed left-0 top-0 z-40 flex h-screen w-[240px] flex-col font-mono">
      <div className="border-b border-accent/15 px-5 py-5">
        <Logo />
        <p className="mt-2 text-[10px] uppercase tracking-widest text-muted">
          <span className="text-accent">●</span> sys online
        </p>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        <p className="mb-2 px-3 text-[10px] uppercase tracking-widest text-muted">{"// main"}</p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`terminal-prompt flex items-center gap-2 rounded-card px-3 py-2.5 text-xs transition-all ${
                active ? "terminal-nav-active" : "text-muted hover:bg-surface hover:text-ink"
              }`}
            >
              <Icon size={14} className={active ? "text-accent" : "opacity-60"} />
              {item.label}()
            </Link>
          );
        })}

        {activeProjectId && (
          <>
            <p className="mb-2 mt-6 px-3 text-[10px] uppercase tracking-widest text-muted">
              {`// project::${activeProjectId.slice(0, 8)}`}
            </p>
            {[
              { href: `/project/${activeProjectId}/spec`, label: "spec_view", icon: FileText },
              { href: `/project/${activeProjectId}/diagrams`, label: "diagrams", icon: GitBranch },
              { href: `/project/${activeProjectId}/export`, label: "export", icon: Share2 },
            ].map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`terminal-prompt flex items-center gap-2 rounded-card px-3 py-2.5 text-xs transition-all ${
                    active ? "terminal-nav-active" : "text-muted hover:bg-surface hover:text-ink"
                  }`}
                >
                  <Icon size={14} className={active ? "text-accent" : "opacity-60"} />
                  {item.label}()
                </Link>
              );
            })}
          </>
        )}

        <p className="mb-2 mt-6 px-3 text-[10px] uppercase tracking-widest text-muted">{"// account"}</p>
        {settingsItems.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`terminal-prompt flex items-center gap-2 rounded-card px-3 py-2.5 text-xs transition-all ${
                active ? "terminal-nav-active" : "text-muted hover:bg-surface hover:text-ink"
              }`}
            >
              <Icon size={14} className={active ? "text-accent" : "opacity-60"} />
              {item.label}()
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-accent/15 p-4">
        {user && (
          <div className="hud-panel mb-3 px-3 py-2.5">
            <p className="truncate text-xs font-medium text-ink">{user.full_name}</p>
            <p className="truncate text-[10px] text-muted">{user.email}</p>
            {user.is_demo && (
              <span className="mt-1 inline-block text-[10px] font-semibold text-accent">[DEMO]</span>
            )}
          </div>
        )}
        <button
          onClick={logout}
          className="terminal-prompt flex w-full items-center gap-2 rounded-card px-3 py-2.5 text-xs text-muted transition-all hover:bg-surface hover:text-ink"
        >
          <LogOut size={14} />
          logout()
        </button>
      </div>
    </aside>
  );
}

export function TopBar({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-accent/15 bg-navy/95 px-8 backdrop-blur-xl">
      <div>
        <h1 className="font-mono text-sm font-semibold text-ink">
          <span className="text-accent">&gt;</span> {title}
        </h1>
        {subtitle && <p className="font-mono text-xs text-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
