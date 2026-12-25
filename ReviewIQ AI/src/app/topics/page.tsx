"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import { Tags, TrendingUp, TrendingDown, Minus, ArrowRight } from "lucide-react";
import type { TopicCluster } from "@/types";

export default function TopicsPage() {
  const [clusters, setClusters] = useState<TopicCluster[]>([]);
  const [sort, setSort] = useState("count");

  useEffect(() => {
    fetch(`/api/topics?sort=${sort}`).then((r) => r.json()).then((d) => setClusters(d.clusters || []));
  }, [sort]);

  const TrendIcon = ({ trend }: { trend: string }) => {
    if (trend === "up") return <TrendingUp size={14} className="text-coral" />;
    if (trend === "down") return <TrendingDown size={14} className="text-positive" />;
    return <Minus size={14} className="text-muted" />;
  };

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2"><Tags size={20} className="text-coral" /></div>
            <h1 className="text-2xl font-bold text-text">Topic Analysis</h1>
            <p className="text-sm text-muted">Semantic clusters from your review data</p>
          </div>
          <select className="input-field w-auto" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="count">Most Mentioned</option>
            <option value="negative">Most Negative</option>
            <option value="trending_up">Trending Up</option>
            <option value="trending_down">Trending Down</option>
          </select>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {clusters.map((cluster) => (
            <Link key={cluster.id} href={`/topics/${cluster.id}`} className="card card-hover block p-6">
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-bold text-text">{cluster.name}</h3>
                <div className="flex items-center gap-1">
                  <TrendIcon trend={cluster.trend} />
                  {cluster.trend_percent > 0 && (
                    <span className={`text-xs ${cluster.trend === "up" && cluster.avg_sentiment < 50 ? "text-coral" : "text-muted"}`}>
                      {cluster.trend_percent}%
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-3 flex gap-4 text-sm text-muted">
                <span><span className="metric-value text-text">{cluster.review_count}</span> reviews</span>
                <span>Avg sentiment: <span className={`metric-value ${cluster.avg_sentiment < 40 ? "text-coral" : cluster.avg_sentiment > 70 ? "text-positive" : "text-text"}`}>{cluster.avg_sentiment}</span></span>
              </div>
              <p className="mt-3 text-sm italic text-muted">&ldquo;{cluster.sample_quote.slice(0, 100)}...&rdquo;</p>
              {cluster.version_correlation && (
                <p className="mt-2 text-xs text-coral">{cluster.version_correlation.slice(0, 80)}...</p>
              )}
              <div className="mt-4 flex items-center gap-1 text-xs text-coral">
                View details <ArrowRight size={12} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
