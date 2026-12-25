"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { ContentCard } from "@/components/content/ContentCard";
import type { ContentSlot } from "@/types";
import { Calendar, Circle } from "lucide-react";

export default function ContentPage() {
  const [calendar, setCalendar] = useState<ContentSlot[]>([]);
  const [selected, setSelected] = useState<ContentSlot | null>(null);

  useEffect(() => {
    fetch("/api/content")
      .then((r) => r.json())
      .then((d) => setCalendar(d.calendar));
  }, []);

  return (
    <AppLayout>
      <div className="p-4 md:p-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-bold text-text">Content Studio</h1>
          <p className="mt-1 text-muted">
            AI-generated content tailored to your business, weather, reviews, and local events.
          </p>
        </div>

        {/* Legend */}
        <div className="business-card mb-6 flex flex-wrap gap-6 text-xs text-muted">
          <span className="flex items-center gap-2">
            <Circle size={10} className="fill-amber text-amber" /> Posted
          </span>
          <span className="flex items-center gap-2">
            <Circle size={10} className="fill-muted text-muted" /> Recommended
          </span>
          <span className="flex items-center gap-2">
            <Circle size={10} className="text-border" fill="none" /> Open slot
          </span>
        </div>

        {/* Week calendar */}
        <div className="business-card mb-6">
          <div className="mb-4 flex items-center gap-2">
            <Calendar size={16} className="text-amber" />
            <h2 className="font-display text-lg font-semibold text-text">This Week</h2>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {calendar.map((slot) => (
              <button
                key={slot.id}
                onClick={() => slot.status !== "empty" && setSelected(slot)}
                className={`rounded-card border p-3 text-center transition-all ${
                  slot.status === "posted"
                    ? "border-amber/30 bg-amber/5"
                    : slot.status === "recommended"
                      ? "border-border bg-surface hover:border-amber/50"
                      : "border-dashed border-border bg-dusk opacity-50"
                } ${selected?.id === slot.id ? "ring-1 ring-amber" : ""}`}
              >
                <div className="text-[10px] font-semibold uppercase text-muted">{slot.day}</div>
                <div className="text-xs text-text">{slot.date}</div>
                <div className="mt-2 flex justify-center">
                  {slot.status === "posted" && <Circle size={8} className="fill-amber text-amber" />}
                  {slot.status === "recommended" && <Circle size={8} className="fill-muted text-muted" />}
                  {slot.status === "empty" && <Circle size={8} className="text-border" />}
                </div>
                {slot.title && (
                  <div className="mt-1 truncate text-[10px] text-muted">{slot.title}</div>
                )}
              </button>
            ))}
          </div>
        </div>

        {selected && selected.status !== "empty" && (
          <ContentCard slot={selected} onClose={() => setSelected(null)} />
        )}

        {!selected && (
          <div className="grid gap-4 md:grid-cols-2">
            {calendar
              .filter((s) => s.status === "recommended")
              .map((slot) => (
                <ContentCard key={slot.id} slot={slot} compact onSelect={() => setSelected(slot)} />
              ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
