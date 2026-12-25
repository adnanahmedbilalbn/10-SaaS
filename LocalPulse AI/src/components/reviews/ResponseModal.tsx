"use client";

import { useEffect, useState } from "react";
import type { Review } from "@/types";
import { StarRating, PlatformBadge } from "@/components/reviews/StarRating";
import { X, Loader2, Send } from "lucide-react";

export function ResponseModal({
  review,
  onClose,
}: {
  review: Review;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);

  useEffect(() => {
    fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId: review.id }),
    })
      .then((r) => r.json())
      .then((d) => {
        setDraft(d.draft || "");
        setLoading(false);
      });
  }, [review.id]);

  function handlePublish() {
    setPublishing(true);
    setTimeout(() => {
      setPublishing(false);
      setPublished(true);
    }, 1500);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center">
      <div className="business-card max-h-[90vh] w-full max-w-lg overflow-y-auto">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-text">AI Response Draft</h2>
            <div className="mt-2 flex items-center gap-2">
              <StarRating rating={review.rating} size={14} />
              <PlatformBadge platform={review.platform} />
            </div>
          </div>
          <button onClick={onClose} className="text-muted hover:text-text">
            <X size={20} />
          </button>
        </div>

        <div className="mt-4 rounded-card bg-dusk p-3">
          <p className="text-xs text-muted">Original review:</p>
          <p className="mt-1 text-sm text-text">{review.text}</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-amber" />
            <span className="ml-2 text-sm text-muted">Claude is writing your response...</span>
          </div>
        ) : published ? (
          <div className="py-8 text-center">
            <p className="font-display text-lg font-semibold text-amber">Response published!</p>
            <p className="mt-1 text-sm text-muted">
              Posted to {review.platform === "google" ? "Google My Business" : "Yelp"}.
            </p>
            <button onClick={onClose} className="btn-primary mt-4">Done</button>
          </div>
        ) : (
          <>
            <textarea
              className="input-field mt-4 min-h-[140px] resize-y"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <p className="mt-2 text-[10px] text-muted">
              {draft.split(/\s+/).filter(Boolean).length} words · Under 100 words recommended
            </p>
            <div className="mt-4 flex gap-3">
              <button onClick={handlePublish} className="btn-primary flex-1" disabled={publishing}>
                {publishing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Send size={14} /> Publish to {review.platform === "google" ? "Google" : "Yelp"}
                  </>
                )}
              </button>
              <button onClick={onClose} className="btn-secondary">Cancel</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
