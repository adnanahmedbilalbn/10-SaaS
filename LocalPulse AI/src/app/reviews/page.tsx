"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { ResponseModal } from "@/components/reviews/ResponseModal";
import type { Review } from "@/types";
import { Filter } from "lucide-react";

type FilterPlatform = "all" | "google" | "yelp";
type FilterStatus = "all" | "new" | "responded";
type FilterRating = "all" | "1" | "2" | "3" | "4" | "5";

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [platform, setPlatform] = useState<FilterPlatform>("all");
  const [status, setStatus] = useState<FilterStatus>("all");
  const [rating, setRating] = useState<FilterRating>("all");

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d) => setReviews(d.reviews));
  }, []);

  const filtered = reviews.filter((r) => {
    if (platform !== "all" && r.platform !== platform) return false;
    if (status !== "all" && r.status !== status) return false;
    if (rating !== "all" && r.rating !== Number(rating)) return false;
    return true;
  });

  const newCount = reviews.filter((r) => r.status === "new").length;

  return (
    <AppLayout>
      <div className="p-4 md:p-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-bold text-text">Reviews Hub</h1>
          <p className="mt-1 text-muted">
            All reviews from Google + Yelp in one feed.
            {newCount > 0 && (
              <span className="ml-2 text-amber">{newCount} need response</span>
            )}
          </p>
        </div>

        {/* Filters */}
        <div className="business-card mb-6 flex flex-wrap items-center gap-4">
          <Filter size={16} className="text-muted" />
          <select className="input-field w-auto py-2 text-xs" value={platform} onChange={(e) => setPlatform(e.target.value as FilterPlatform)}>
            <option value="all">All Platforms</option>
            <option value="google">Google</option>
            <option value="yelp">Yelp</option>
          </select>
          <select className="input-field w-auto py-2 text-xs" value={rating} onChange={(e) => setRating(e.target.value as FilterRating)}>
            <option value="all">All Ratings</option>
            {[5, 4, 3, 2, 1].map((s) => (
              <option key={s} value={s}>{s} Stars</option>
            ))}
          </select>
          <select className="input-field w-auto py-2 text-xs" value={status} onChange={(e) => setStatus(e.target.value as FilterStatus)}>
            <option value="all">All Status</option>
            <option value="new">Needs Response</option>
            <option value="responded">Responded</option>
          </select>
        </div>

        <div className="space-y-4">
          {filtered.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onGenerate={() => setSelectedReview(review)}
            />
          ))}
          {filtered.length === 0 && (
            <p className="py-12 text-center text-muted">No reviews match your filters.</p>
          )}
        </div>
      </div>

      {selectedReview && (
        <ResponseModal
          review={selectedReview}
          onClose={() => setSelectedReview(null)}
        />
      )}
    </AppLayout>
  );
}
