"use client";

import { Fragment, useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StarRating } from "@/components/reviews/StarRating";
import { SentimentBadge } from "@/components/reviews/SentimentBadge";
import { MessageSquare, ChevronDown, Reply, Ticket } from "lucide-react";
import type { Review } from "@/types";

const SOURCE_LABELS: Record<string, string> = {
  app_store: "App Store",
  google_play: "Google Play",
  g2: "G2",
  capterra: "Capterra",
  trustpilot: "Trustpilot",
  amazon: "Amazon",
  csv: "CSV",
};

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filters, setFilters] = useState({ rating: "", sentiment: "", source: "", status: "", sort: "recent" });

  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    fetch(`/api/reviews?${params}`).then((r) => r.json()).then((d) => setReviews(d.reviews || []));
  }, [filters]);

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8">
          <div className="flex items-center gap-2"><MessageSquare size={20} className="text-coral" /></div>
          <h1 className="text-2xl font-bold text-text">Reviews Feed</h1>
          <p className="text-sm text-muted">{reviews.length} reviews</p>
        </div>

        <div className="mb-6 flex flex-wrap gap-3">
          <select className="input-field w-auto" value={filters.rating} onChange={(e) => setFilters({ ...filters, rating: e.target.value })}>
            <option value="">All Ratings</option>
            {[1, 2, 3, 4, 5].map((r) => <option key={r} value={r}>{r} Star{r > 1 ? "s" : ""}</option>)}
          </select>
          <select className="input-field w-auto" value={filters.sentiment} onChange={(e) => setFilters({ ...filters, sentiment: e.target.value })}>
            <option value="">All Sentiment</option>
            <option value="positive">Positive</option>
            <option value="negative">Negative</option>
            <option value="neutral">Neutral</option>
          </select>
          <select className="input-field w-auto" value={filters.source} onChange={(e) => setFilters({ ...filters, source: e.target.value })}>
            <option value="">All Sources</option>
            {Object.entries(SOURCE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select className="input-field w-auto" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All Status</option>
            <option value="new">Unresponded</option>
            <option value="responded">Responded</option>
            <option value="ticket_created">Ticket Created</option>
          </select>
          <select className="input-field w-auto" value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
            <option value="recent">Most Recent</option>
            <option value="lowest">Lowest Rated</option>
            <option value="unresponded">Unresponded First</option>
          </select>
        </div>

        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-raised text-left text-xs text-muted">
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Review</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Sentiment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((review) => (
                <Fragment key={review.id}>
                  <tr className="data-table-row cursor-pointer" onClick={() => setExpanded(expanded === review.id ? null : review.id)}>
                    <td className="px-4 py-3"><StarRating rating={review.rating} /></td>
                    <td className="max-w-xs truncate px-4 py-3 text-text">{review.text}</td>
                    <td className="px-4 py-3 text-muted">{SOURCE_LABELS[review.source]}</td>
                    <td className="px-4 py-3 text-muted">{new Date(review.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3"><SentimentBadge sentiment={review.sentiment} /></td>
                    <td className="px-4 py-3">
                      <span className={`rounded px-2 py-0.5 text-xs ${review.status === "new" ? "bg-coral/10 text-coral" : review.status === "responded" ? "bg-positive/10 text-positive" : "bg-surface-raised text-muted"}`}>
                        {review.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3"><ChevronDown size={14} className={`text-muted transition-transform ${expanded === review.id ? "rotate-180" : ""}`} /></td>
                  </tr>
                  {expanded === review.id && (
                    <tr className="bg-surface-raised">
                      <td colSpan={7} className="px-4 py-4">
                        <p className="text-sm text-text">{review.text}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {review.topics.map((t) => (
                            <span key={t} className="rounded bg-coral/10 px-2 py-0.5 text-xs text-coral">{t}</span>
                          ))}
                        </div>
                        <div className="mt-3 flex gap-2">
                          <button className="btn-primary text-xs"><Reply size={14} /> Generate Response</button>
                          <button className="btn-secondary text-xs"><Ticket size={14} /> Create Ticket</button>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
