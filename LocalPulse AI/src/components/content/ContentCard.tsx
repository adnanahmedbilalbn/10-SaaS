"use client";

import type { ContentSlot } from "@/types";
import { Camera, Clock, Hash, X, Check } from "lucide-react";
import { useState } from "react";

export function ContentCard({
  slot,
  compact,
  onClose,
  onSelect,
}: {
  slot: ContentSlot;
  compact?: boolean;
  onClose?: () => void;
  onSelect?: () => void;
}) {
  const [scheduled, setScheduled] = useState(false);

  if (compact) {
    return (
      <button
        onClick={onSelect}
        className="business-card card-hover text-left"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-amber">{slot.day} · {slot.date}</span>
          <span className="text-[10px] text-muted">{slot.platform || "Recommended"}</span>
        </div>
        <h3 className="mt-2 font-display text-sm font-semibold text-text">{slot.title}</h3>
        <p className="mt-1 line-clamp-2 text-xs text-muted">{slot.caption}</p>
      </button>
    );
  }

  return (
    <div className="business-card">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-semibold text-amber">{slot.day} · {slot.date}</span>
          <h3 className="mt-1 font-display text-lg font-semibold text-text">{slot.title}</h3>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-muted hover:text-text">
            <X size={18} />
          </button>
        )}
      </div>

      {slot.status === "posted" ? (
        <div className="mt-4">
          <p className="text-sm text-text">{slot.caption}</p>
          <span className="mt-2 inline-block text-xs text-amber">✓ Posted to {slot.platform}</span>
        </div>
      ) : scheduled ? (
        <div className="mt-4 py-6 text-center">
          <Check className="mx-auto h-8 w-8 text-amber" />
          <p className="mt-2 font-display font-semibold text-text">Scheduled!</p>
          <p className="text-sm text-muted">Will post at {slot.best_time} via Meta API.</p>
        </div>
      ) : (
        <>
          <p className="mt-4 text-sm leading-relaxed text-text">{slot.caption}</p>

          {slot.hashtags && (
            <div className="mt-3 flex flex-wrap gap-2">
              <Hash size={12} className="mt-0.5 text-muted" />
              {slot.hashtags.map((tag) => (
                <span key={tag} className="text-xs text-amber">{tag}</span>
              ))}
            </div>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {slot.best_time && (
              <div className="flex items-center gap-2 rounded-card bg-dusk p-3">
                <Clock size={14} className="text-amber" />
                <div>
                  <p className="text-[10px] text-muted">Best time to post</p>
                  <p className="text-sm font-semibold text-text">{slot.best_time}</p>
                </div>
              </div>
            )}
            {slot.image_prompt && (
              <div className="flex items-start gap-2 rounded-card bg-dusk p-3">
                <Camera size={14} className="mt-0.5 shrink-0 text-amber" />
                <div>
                  <p className="text-[10px] text-muted">Photo to take</p>
                  <p className="text-xs text-text">{slot.image_prompt}</p>
                </div>
              </div>
            )}
          </div>

          <button onClick={() => setScheduled(true)} className="btn-primary mt-4">
            Approve & Schedule
          </button>
        </>
      )}
    </div>
  );
}
