"use client";

import { format } from "date-fns";
import type { Review } from "@/types";
import { StarRating, PlatformBadge } from "@/components/reviews/StarRating";
import { Sparkles } from "lucide-react";

export function ReviewCard({
  review,
  onGenerate,
}: {
  review: Review;
  onGenerate: () => void;
}) {
  return (
    <div className={`review-card ${review.platform === "google" ? "review-card-google" : "review-card-yelp"}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <StarRating rating={review.rating} />
          <PlatformBadge platform={review.platform} />
          {review.is_negative && (
            <span className="rounded bg-amber/15 px-2 py-0.5 text-[10px] font-semibold text-amber">
              URGENT
            </span>
          )}
        </div>
        <span className="text-xs text-muted">
          {format(new Date(review.date), "MMM d, yyyy")}
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-text">{review.text}</p>
      <p className="mt-2 text-xs text-muted">— {review.author}</p>

      {review.response && (
        <div className="mt-3 rounded-card border border-border bg-dusk p-3">
          <p className="text-[10px] font-semibold uppercase text-muted">Your Response</p>
          <p className="mt-1 text-sm text-text">{review.response}</p>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between">
        <span className={`text-xs font-semibold ${review.status === "responded" ? "text-amber" : "text-muted"}`}>
          {review.status === "responded" ? "✓ Responded" : "Needs response"}
        </span>
        {review.status !== "responded" && (
          <button onClick={onGenerate} className="btn-primary py-1.5 text-xs">
            <Sparkles size={12} /> Generate Response
          </button>
        )}
      </div>
    </div>
  );
}
