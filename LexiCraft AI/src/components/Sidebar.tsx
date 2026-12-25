"use client";

import Link from "next/link";
import type { SessionUser } from "@/types";
import {
  LayoutDashboard,
  FilePlus,
  Archive,
  BookOpen,
  CreditCard,
  Key,
  LogOut,
  Scale,
} from "lucide-react";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/new", label: "New Document", icon: FilePlus },
  { href: "/vault", label: "Document Vault", icon: Archive },
  { href: "/clauses", label: "Clause Library", icon: BookOpen },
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
    <aside className="sidebar-swiss fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col">
      <div className="border-b border-border px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center border border-gold/40 bg-gold/5">
            <Scale className="h-5 w-5 text-gold" strokeWidth={1.5} />
          </div>
          <div>
            <div className="font-serif text-sm font-bold tracking-wide text-parchment">LexiCraft AI</div>
            <div className="text-[9px] uppercase tracking-[0.18em] text-muted">Legal Automation</div>
          </div>
        </div>
      </div>

      <div className="px-6 py-4">
        <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted">Practice</div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                active ? "nav-active" : "text-muted hover:text-parchment"
              }`}
            >
              <Icon size={15} strokeWidth={1.5} />
              <span className="tracking-wide">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-5">
        {user && (
          <div className="mb-4 border border-border/60 bg-surface/50 p-3">
            <div className="font-serif text-sm text-parchment">{user.full_name}</div>
            <div className="truncate text-xs text-muted">{user.email}</div>
            {user.is_demo && (
              <span className="mt-2 inline-block border border-gold/30 px-2 py-0.5 text-[9px] uppercase tracking-wider text-gold">
                Demo
              </span>
            )}
          </div>
        )}
        <button onClick={handleLogout} className="btn-ghost w-full justify-start text-xs uppercase tracking-wider">
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  );
}
