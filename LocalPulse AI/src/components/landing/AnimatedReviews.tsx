"use client";

import { useEffect, useState } from "react";
import { StarRating, PlatformBadge } from "@/components/reviews/StarRating";

const SAMPLE_REVIEWS = [
  { platform: "google" as const, rating: 5, text: "Best lasagna outside of Italy! Maria made us feel like family.", author: "Sarah M.", delay: 0 },
  { platform: "yelp" as const, rating: 4, text: "Love the organic ingredients — you can taste the difference.", author: "Alex T.", delay: 2000 },
  { platform: "google" as const, rating: 5, text: "Hidden gem! Wood-fired margherita is perfection.", author: "Emily R.", delay: 4000 },
];

export function AnimatedReviews() {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    const timers = SAMPLE_REVIEWS.map((_, i) =>
      setTimeout(() => setVisible(i + 1), SAMPLE_REVIEWS[i].delay + 500)
    );
    const loop = setInterval(() => {
      setVisible(0);
      SAMPLE_REVIEWS.forEach((_, i) =>
        setTimeout(() => setVisible(i + 1), SAMPLE_REVIEWS[i].delay + 500)
      );
    }, 8000);
    return () => {
      timers.forEach(clearTimeout);
      clearInterval(loop);
    };
  }, []);

  return (
    <div className="space-y-3">
      {SAMPLE_REVIEWS.map((review, i) => (
        <div
          key={i}
          className={`review-card transition-all duration-500 ${
            i < visible ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"
          } ${review.platform === "google" ? "review-card-google" : "review-card-yelp"}`}
        >
          <div className="mb-2 flex items-center justify-between">
            <StarRating rating={review.rating} size={14} />
            <PlatformBadge platform={review.platform} />
          </div>
          <p className="text-sm text-text">&ldquo;{review.text}&rdquo;</p>
          <p className="mt-2 text-xs text-muted">— {review.author}</p>
        </div>
      ))}
      <div className="flex items-center gap-2 text-xs text-muted">
        <span className="pulse-dot" />
        Pulling reviews in real time from Google & Yelp
      </div>
    </div>
  );
}
