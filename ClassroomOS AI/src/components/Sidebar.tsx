"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SessionUser } from "@/types";
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Home,
  BookOpen,
  MessageCircle,
  ClipboardList,
  GraduationCap,
  LogOut,
} from "lucide-react";

interface SidebarProps {
  user: SessionUser | null;
  mode: "teacher" | "student";
}

export function Sidebar({ user, mode }: SidebarProps) {
  const pathname = usePathname();

  const teacherLinks = [
    { href: "/teacher/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/teacher/analytics", label: "Analytics", icon: BarChart3 },
  ];

  const studentLinks = [
    { href: "/student/dashboard", label: "Home", icon: Home },
    { href: "/student/learn/fraction-division", label: "Learn", icon: BookOpen },
    { href: "/student/tutor", label: "AI Tutor", icon: MessageCircle },
    { href: "/student/placement", label: "Placement", icon: ClipboardList },
  ];

  const links = mode === "teacher" ? teacherLinks : studentLinks;

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/login");
  }

  return (
    <aside className="clay-sidebar fixed left-0 top-0 z-40 flex h-screen w-[252px] flex-col">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="clay-orb flex h-10 w-10 items-center justify-center">
            <GraduationCap className="h-5 w-5 text-chalkboard" />
          </div>
          <span className="font-display text-lg font-bold text-text">
            Classroom<span className="text-sage">OS</span>
          </span>
        </Link>
        <p className="mt-2 text-xs capitalize text-muted">{mode} portal</p>
      </div>

      <nav className="flex-1 space-y-1 px-4">
        {links.map((link) => {
          const active = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-[16px] px-4 py-3 text-sm font-medium transition-all ${
                active
                  ? "bg-sage/15 text-sage shadow-[inset_0_1px_0_rgba(254,249,195,0.1)]"
                  : "text-muted hover:bg-surface-raised/80 hover:text-text"
              }`}
            >
              <link.icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4">
        {user && (
          <div className="clay-card mb-3 flex items-center gap-3 p-3">
            <div className="clay-orb flex h-9 w-9 items-center justify-center text-sm font-bold text-chalkboard">
              {user.full_name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-text">{user.full_name}</div>
              <div className="text-xs capitalize text-muted">{user.role}</div>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="btn-ghost w-full justify-start rounded-[16px] text-muted hover:text-text"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </aside>
  );
}

export function TeacherSidebar({ user }: { user: SessionUser | null }) {
  return <Sidebar user={user} mode="teacher" />;
}

export function StudentSidebar({ user }: { user: SessionUser | null }) {
  return <Sidebar user={user} mode="student" />;
}
