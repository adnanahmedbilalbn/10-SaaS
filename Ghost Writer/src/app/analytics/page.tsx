"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { TopBar } from "@/components/Sidebar";
import { PlatformIcon } from "@/components/PlatformIcon";
import { MOCK_STATS } from "@/lib/mock-data";
import { TrendingUp } from "lucide-react";

type AnalyticsRow = {
  title: string;
  platform: string;
  date: string;
  impressions: number;
  likes: number;
  comments: number;
  profile_clicks: number;
};

export default function AnalyticsPage() {
  const [insights, setInsights] = useState("");
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsRow[]>([]);

  useEffect(() => {
    fetch("/api/analytics")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load analytics");
        return res.json();
      })
      .then((data) => {
        if (data.posts) setAnalyticsData(data.posts);
      })
      .catch(() => setAnalyticsData([]));
  }, []);

  const loadInsights = async () => {
    setLoadingInsights(true);
    try {
      const res = await fetch("/api/analytics/insights", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setInsights(data.insights);
      }
    } catch {
      setInsights(
        "Your top posts share a pattern: bold opening statements, personal anecdotes, and clear calls to action. Posts with contrarian takes drove 2.3x more engagement than educational content."
      );
    } finally {
      setLoadingInsights(false);
    }
  };

  const maxFollowers = Math.max(...MOCK_STATS.followerGrowth.map((f) => f.followers));

  return (
    <AppLayout>
      <TopBar title="Analytics" subtitle="Performance across LinkedIn and X" />

      <div className="p-8">
        <div className="card-hover mb-8 rounded-2xl border border-line bg-card p-8">
          <h2 className="mb-8 text-sm font-semibold text-ink">Follower Growth</h2>
          <div className="flex items-end gap-3" style={{ height: 200 }}>
            {MOCK_STATS.followerGrowth.map((point) => (
              <div key={point.month} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-xs font-semibold text-accent">
                  {(point.followers / 1000).toFixed(1)}k
                </span>
                <div
                  className="w-full rounded-t-lg bg-accent transition-all"
                  style={{ height: `${(point.followers / maxFollowers) * 160}px` }}
                />
                <span className="text-xs text-muted">{point.month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-hover mb-8 overflow-hidden rounded-2xl border border-line bg-card">
          <div className="border-b border-line px-6 py-4">
            <h2 className="text-sm font-semibold text-ink">Posts Performance</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs font-medium uppercase tracking-wider text-muted">
                  <th className="px-6 py-3">Title</th>
                  <th className="px-6 py-3">Platform</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3 text-right">Impressions</th>
                  <th className="px-6 py-3 text-right">Likes</th>
                  <th className="px-6 py-3 text-right">Comments</th>
                  <th className="px-6 py-3 text-right">Profile Clicks</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData.map((row, i) => (
                  <tr key={i} className="border-b border-line transition-colors last:border-0 hover:bg-canvas/50">
                    <td className="px-6 py-4 font-medium text-ink">{row.title}</td>
                    <td className="px-6 py-4">
                      <PlatformIcon platform={row.platform as "linkedin" | "twitter"} size={14} />
                    </td>
                    <td className="px-6 py-4 text-muted">{row.date}</td>
                    <td className="px-6 py-4 text-right text-ink">{row.impressions.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right text-ink">{row.likes}</td>
                    <td className="px-6 py-4 text-right text-ink">{row.comments}</td>
                    <td className="px-6 py-4 text-right font-semibold text-accent">{row.profile_clicks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="stat-card card-hover">
            <h2 className="mb-6 text-sm font-semibold text-ink">Best Performing Topics</h2>
            <div className="space-y-4">
              {MOCK_STATS.topTags.map((tag) => (
                <div key={tag.tag} className="flex items-center justify-between border-b border-line pb-4 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-ink">{tag.tag}</p>
                    <p className="text-xs text-muted">{tag.count} posts</p>
                  </div>
                  <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                    {tag.avgEngagement}% avg
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="stat-card card-hover">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">What&apos;s Working</h2>
              <button className="btn-secondary px-4 py-2 text-xs" onClick={loadInsights} disabled={loadingInsights}>
                <TrendingUp size={14} />
                {loadingInsights ? "Analyzing..." : "Analyze"}
              </button>
            </div>
            {insights ? (
              <p className="text-sm leading-relaxed text-muted">{insights}</p>
            ) : (
              <p className="text-sm text-subtle">
                Click analyze to get AI insights on your top 5 performing posts.
              </p>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
