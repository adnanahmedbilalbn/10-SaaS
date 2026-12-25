"use client";

import Link from "next/link";
import type { SessionUser } from "@/types";
import {
  LayoutDashboard,
  Truck,
  Sun,
  Bell,
  CreditCard,
  Key,
  LogOut,
  Radar,
  Terminal,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/dashboard", label: "CMD://dashboard", icon: LayoutDashboard },
  { href: "/suppliers", label: "CMD://suppliers", icon: Truck },
  { href: "/briefing", label: "CMD://briefing", icon: Sun },
  { href: "/alerts", label: "CMD://alerts", icon: Bell },
  { href: "/settings/integrations", label: "CMD://api_keys", icon: Key },
  { href: "/settings/billing", label: "CMD://billing", icon: CreditCard },
];

const bootLines = [
  "SYS_INIT... OK",
  "NET_LINK... OK",
  "RISK_ENGINE... OK",
  "MONITOR_ACTIVE",
];

export function Sidebar({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const [bootIndex, setBootIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setBootIndex((i) => (i + 1) % bootLines.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/login");
  }

  return (
    <aside className="ops-sidebar fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col font-mono">
      <div className="border-b border-neon/10 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center border border-neon/30 bg-neon/5">
            <Radar className="h-4 w-4 text-neon" />
            <span className="pulse-dot absolute -right-1 -top-1" />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-neon">SUPPLYMIND</div>
            <div className="text-[9px] text-muted">OPS v2.4.1</div>
          </div>
        </div>
      </div>

      <div className="border-b border-neon/10 px-4 py-2">
        <div className="flex items-center gap-2 text-[9px] text-neon/70">
          <Terminal size={10} />
          <span>{bootLines[bootIndex]}</span>
        </div>
      </div>

      <div className="border-b border-neon/10 px-4 py-3">
        <div className="grid grid-cols-2 gap-2 text-[9px]">
          <div className="rounded border border-neon/10 bg-navy p-2">
            <div className="text-muted">NODES</div>
            <div className="text-neon">847</div>
          </div>
          <div className="rounded border border-risk-high/30 bg-navy p-2">
            <div className="text-muted">ALERTS</div>
            <div className="text-risk-high">12</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">
        <div className="mb-2 px-2 text-[9px] uppercase tracking-widest text-muted">{"// commands"}</div>
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 px-3 py-2 text-xs transition-colors ${
                active
                  ? "nav-active border-l-2 border-neon bg-neon/5 text-neon"
                  : "text-muted hover:bg-navy hover:text-text"
              }`}
            >
              <Icon size={14} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-neon/10 p-3">
        {user && (
          <div className="mb-3 rounded border border-neon/10 bg-navy p-2 text-xs">
            <div className="text-neon">{">"} {user.full_name}</div>
            <div className="truncate text-muted">{user.email}</div>
            {user.is_demo && (
              <span className="mt-1 inline-block text-[9px] text-neon">[DEMO_MODE]</span>
            )}
          </div>
        )}
        <button
          onClick={handleLogout}
          className="btn-ghost w-full justify-start font-mono text-xs text-muted hover:text-neon"
        >
          <LogOut size={12} /> logout --force
        </button>
      </div>
    </aside>
  );
}
