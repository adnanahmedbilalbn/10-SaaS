"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StarRating } from "@/components/reviews/StarRating";
import { Reply, SkipForward, Send } from "lucide-react";
import type { Review } from "@/types";

interface QueueItem extends Review {
  suggested_response: string;
}

export default function ResponsesPage() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [editing, setEditing] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/responses").then((r) => r.json()).then((d) => {
      setQueue(d.queue || []);
      const initial: Record<string, string> = {};
      (d.queue || []).forEach((item: QueueItem) => { initial[item.id] = item.suggested_response; });
      setEditing(initial);
    });
  }, []);

  async function handleAction(reviewId: string, action: "publish" | "skip") {
    await fetch("/api/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ review_id: reviewId, action, response: editing[reviewId] }),
    });
    setQueue((prev) => prev.filter((r) => r.id !== reviewId));
  }

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8">
          <div className="flex items-center gap-2"><Reply size={20} className="text-coral" /></div>
          <h1 className="text-2xl font-bold text-text">Response Center</h1>
          <p className="text-sm text-muted">{queue.length} unresponded reviews · sorted by priority</p>
        </div>

        <div className="space-y-6">
          {queue.map((item) => (
            <div key={item.id} className="card p-6">
              <div className="flex items-center gap-3">
                <StarRating rating={item.rating} />
                <span className="text-sm font-medium text-text">{item.author}</span>
                <span className="text-xs text-muted">{new Date(item.date).toLocaleDateString()}</span>
              </div>
              <p className="mt-3 text-sm text-text">{item.text}</p>
              <div className="mt-4">
                <label className="mb-2 block text-xs font-semibold uppercase text-muted">AI-Generated Response</label>
                <textarea
                  className="input-field min-h-[100px] resize-y"
                  value={editing[item.id] || ""}
                  onChange={(e) => setEditing({ ...editing, [item.id]: e.target.value })}
                />
              </div>
              <div className="mt-4 flex gap-3">
                <button onClick={() => handleAction(item.id, "publish")} className="btn-primary text-sm">
                  <Send size={14} /> Publish Response
                </button>
                <button onClick={() => handleAction(item.id, "skip")} className="btn-secondary text-sm">
                  <SkipForward size={14} /> Skip
                </button>
              </div>
            </div>
          ))}
          {queue.length === 0 && (
            <div className="card p-12 text-center text-muted">
              All caught up! No unresponded reviews in the queue.
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
