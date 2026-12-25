"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import { StarRating } from "@/components/reviews/StarRating";
import { SentimentBadge } from "@/components/reviews/SentimentBadge";
import { ArrowLeft, Ticket, Reply, Map } from "lucide-react";
import type { TopicCluster, Review } from "@/types";

export default function TopicDetailPage() {
  const params = useParams();
  const [cluster, setCluster] = useState<TopicCluster | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    fetch(`/api/topics?id=${params.id}`)
      .then((r) => r.json())
      .then((d) => setCluster(d.cluster));
  }, [params.id]);

  useEffect(() => {
    if (!cluster) return;
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d) => {
        setReviews((d.reviews || []).filter((r: Review) => cluster.reviews.includes(r.id)));
      });
  }, [cluster]);

  if (!cluster) return <AppLayout><div className="p-8 text-muted">Loading...</div></AppLayout>;

  return (
    <AppLayout>
      <div className="p-8">
        <Link href="/topics" className="mb-6 inline-flex items-center gap-1 text-sm text-muted hover:text-coral">
          <ArrowLeft size={14} /> Back to Topics
        </Link>

        <h1 className="text-2xl font-bold text-text">{cluster.name}</h1>
        <div className="mt-2 flex gap-4 text-sm text-muted">
          <span>{cluster.review_count} reviews</span>
          <span>Avg sentiment: {cluster.avg_sentiment}/100</span>
          {cluster.trend_percent > 0 && <span className="text-coral">↑ {cluster.trend_percent}% trend</span>}
        </div>

        {cluster.version_correlation && (
          <div className="mt-4 rounded-card border border-coral/30 bg-coral/5 p-4 text-sm text-coral">
            {cluster.version_correlation}
          </div>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="card p-4 text-center">
            <div className="metric-value text-2xl font-bold text-positive">{cluster.sentiment_breakdown.positive}</div>
            <div className="text-xs text-muted">Positive</div>
          </div>
          <div className="card p-4 text-center">
            <div className="metric-value text-2xl font-bold text-coral">{cluster.sentiment_breakdown.negative}</div>
            <div className="text-xs text-muted">Negative</div>
          </div>
          <div className="card p-4 text-center">
            <div className="metric-value text-2xl font-bold text-muted">{cluster.sentiment_breakdown.neutral}</div>
            <div className="text-xs text-muted">Neutral</div>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button className="btn-primary text-sm"><Map size={14} /> Create Roadmap Item</button>
          <button className="btn-secondary text-sm"><Reply size={14} /> Generate Bulk Responses</button>
          <button className="btn-secondary text-sm"><Ticket size={14} /> Create Ticket</button>
        </div>

        <div className="mt-8">
          <h2 className="mb-4 font-semibold text-text">Reviews in this cluster</h2>
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="review-card">
                <div className="flex items-center gap-3">
                  <StarRating rating={r.rating} />
                  <SentimentBadge sentiment={r.sentiment} />
                  <span className="text-xs text-muted">{r.author} · {new Date(r.date).toLocaleDateString()}</span>
                </div>
                <p className="mt-2 text-sm text-text">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
