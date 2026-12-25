"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { DeckSlide } from "@/types";
import { Presentation, Download, ChevronDown, ChevronUp } from "lucide-react";

export default function DeckPage() {
  const [slides, setSlides] = useState<DeckSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/deck")
      .then((r) => r.json())
      .then((data) => {
        setSlides(data.deck || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function generateDeck() {
    setLoading(true);
    const res = await fetch("/api/deck", { method: "POST" });
    const data = await res.json();
    if (data.deck) setSlides(data.deck);
    setLoading(false);
  }

  async function exportToSlides() {
    setExporting(true);
    const res = await fetch("/api/deck/export", { method: "POST" });
    const data = await res.json();
    if (data.url) window.open(data.url, "_blank");
    else alert(data.message || "Export initiated. Configure Google Slides API key in settings.");
    setExporting(false);
  }

  if (loading && slides.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian gap-4">
        <p className="text-muted">Loading pitch deck...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian">
      <div className="border-b border-border px-8 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-text">Pitch Deck Builder</h1>
            <p className="mt-1 text-sm text-muted">12-slide structure from your narrative</p>
          </div>
          <div className="flex gap-3">
            {slides.length === 0 && (
              <button onClick={generateDeck} className="btn-primary">Generate Deck</button>
            )}
            {slides.length > 0 && (
              <button onClick={exportToSlides} disabled={exporting} className="btn-primary">
                <Download size={16} /> {exporting ? "Exporting..." : "Export to Google Slides"}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-4 p-8">
        {slides.length === 0 ? (
          <div className="card p-12 text-center">
            <Presentation className="mx-auto h-12 w-12 text-muted" />
            <p className="mt-4 text-muted">Complete your narrative first, then generate your deck outline.</p>
            <Link href="/narrative" className="btn-primary mt-4 inline-flex">Go to Narrative</Link>
          </div>
        ) : (
          slides.map((slide) => (
            <div key={slide.id} className="card overflow-hidden">
              <button
                className="flex w-full items-center justify-between p-5 text-left"
                onClick={() => setExpanded(expanded === slide.id ? null : slide.id)}
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded bg-signal/10 font-display text-sm font-bold text-signal">
                    {slide.number}
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-text">{slide.title}</h3>
                    <p className="text-sm text-muted">{slide.key_message}</p>
                  </div>
                </div>
                {expanded === slide.id ? <ChevronUp size={20} className="text-muted" /> : <ChevronDown size={20} className="text-muted" />}
              </button>
              {expanded === slide.id && (
                <div className="border-t border-border px-5 pb-5">
                  <div className="mt-4">
                    <p className="text-xs font-medium text-signal mb-2">Key bullets</p>
                    <ul className="space-y-1">
                      {slide.bullets.map((b, i) => (
                        <li key={i} className="text-sm text-muted">· {b}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-4">
                    <p className="text-xs font-medium text-signal mb-2">Data to include</p>
                    <div className="flex flex-wrap gap-2">
                      {slide.data_points.map((d, i) => (
                        <span key={i} className="rounded border border-border bg-obsidian px-2 py-1 text-xs text-muted">{d}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
