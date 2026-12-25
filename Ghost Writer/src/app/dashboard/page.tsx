"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import { TopBar } from "@/components/Sidebar";
import { PlatformIcon } from "@/components/PlatformIcon";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState } from "@/components/EmptyState";
import { MOCK_STATS } from "@/lib/mock-data";
import type { Post, SessionUser } from "@/types";
import { Sparkles, TrendingUp, Eye, FileText, ArrowUpRight, PenLine } from "lucide-react";

export default function DashboardPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [generating, setGenerating] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [stats, setStats] = useState(MOCK_STATS);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      });
    fetch("/api/posts")
      .then((r) => r.json())
      .then((d) => {
        if (d.posts) setPosts(d.posts);
        if (d.stats) setStats(d.stats);
      });
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/generate-drafts", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        if (data.posts) setPosts(data.posts);
      }
    } finally {
      setGenerating(false);
    }
  };

  const statCards = [
    {
      label: "Posts this month",
      value: user?.is_demo ? stats.postsPublishedThisMonth : posts.filter((p) => p.status === "published").length,
      change: user?.is_demo ? "+3 vs last month" : "Your activity",
      icon: FileText,
    },
    {
      label: "Profile views",
      value: user?.is_demo ? stats.profileViews.toLocaleString() : "—",
      change: user?.is_demo ? "+12% this week" : "Connect LinkedIn",
      icon: Eye,
    },
    {
      label: "Avg engagement",
      value: user?.is_demo ? `${stats.avgEngagementRate}%` : "—",
      change: user?.is_demo ? "+0.4% vs avg" : "Publish to track",
      icon: TrendingUp,
    },
  ];

  return (
    <AppLayout>
      <TopBar
        title="Dashboard"
        subtitle={user ? `Welcome back, ${user.full_name.split(" ")[0]}` : "Loading..."}
      />

      <div className="p-8">
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          {statCards.map(({ label, value, change, icon: Icon }) => (
            <div key={label} className="stat-card card-hover">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft">
                  <Icon size={18} className="text-accent" />
                </div>
                <span className="text-xs font-medium text-accent">{change}</span>
              </div>
              <p className="text-3xl font-bold text-ink">{value}</p>
              <p className="mt-1 text-sm text-muted">{label}</p>
            </div>
          ))}
        </div>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-ink">This Week&apos;s Drafts</h2>
            <p className="text-sm text-muted">
              {posts.length > 0 ? `${posts.length} posts ready for review` : "No drafts yet"}
            </p>
          </div>
          <button className="btn-primary" onClick={handleGenerate} disabled={generating || user?.is_demo === false && !user?.onboarding_complete}>
            <Sparkles size={16} />
            {generating ? "Generating..." : "Generate More"}
          </button>
        </div>

        {posts.length === 0 ? (
          <EmptyState
            icon={PenLine}
            title={user?.is_demo ? "Demo data loading..." : "No drafts yet"}
            description={
              user?.is_demo
                ? "Explore the demo with sample posts, or sign up to start fresh with your own voice."
                : "Complete onboarding and connect your Anthropic API key, then generate your first drafts."
            }
            action={
              !user?.onboarding_complete && !user?.is_demo ? (
                <Link href="/onboarding" className="btn-primary">
                  Complete setup
                </Link>
              ) : (
                <Link href="/settings/integrations" className="btn-secondary">
                  Connect API keys
                </Link>
              )
            }
          />
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/editor/${post.id}`}
                className="group flex items-center gap-5 rounded-2xl border border-line bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-accent/20 hover:shadow-card"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-canvas">
                  <PlatformIcon platform={post.platform} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex items-center gap-3">
                    <StatusBadge status={post.status} />
                    <span className="text-xs font-medium text-subtle">{post.topic}</span>
                  </div>
                  <h3 className="mb-1 font-semibold text-ink transition-colors group-hover:text-accent">
                    {post.title}
                  </h3>
                  <p className="truncate text-sm text-muted">{post.content.split("\n")[0]}</p>
                </div>
                {post.voice_score && (
                  <div className="hidden shrink-0 text-center sm:block">
                    <div className="rounded-xl bg-accent-soft px-4 py-2">
                      <p className="text-2xl font-bold text-accent">{post.voice_score}</p>
                      <p className="text-xs text-muted">Voice score</p>
                    </div>
                  </div>
                )}
                <ArrowUpRight
                  size={18}
                  className="shrink-0 text-subtle transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                />
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
