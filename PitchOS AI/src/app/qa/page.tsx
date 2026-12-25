"use client";

import { useState, useEffect } from "react";
import { VC_QUESTIONS } from "@/lib/mock-data";
import type { QAItem } from "@/types";
import { HelpCircle, RotateCcw, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

export default function QAPage() {
  const [qa, setQA] = useState<QAItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [practiceMode, setPracticeMode] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetch("/api/qa")
      .then((r) => r.json())
      .then((data) => {
        setQA(data.qa || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function generateQA() {
    setGenerating(true);
    const res = await fetch("/api/qa", { method: "POST" });
    const data = await res.json();
    if (data.qa) setQA(data.qa);
    setGenerating(false);
  }

  const current = practiceMode ? qa[currentIndex] : null;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian">
        <p className="text-muted">Loading Q&A prep...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian">
      <div className="border-b border-border px-8 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-text">Q&A Prep</h1>
            <p className="mt-1 text-sm text-muted">100+ VC questions with AI-generated answers</p>
          </div>
          <div className="flex gap-3">
            {qa.length === 0 ? (
              <button onClick={generateQA} disabled={generating} className="btn-primary">
                <Sparkles size={16} /> {generating ? "Generating..." : "Generate Answers"}
              </button>
            ) : (
              <button
                onClick={() => { setPracticeMode(!practiceMode); setCurrentIndex(0); setShowAnswer(false); }}
                className="btn-primary"
              >
                {practiceMode ? "Exit Practice" : "Practice Mode"}
              </button>
            )}
          </div>
        </div>
      </div>

      {practiceMode && current ? (
        <div className="mx-auto max-w-2xl p-8">
          <div className="card min-h-[400px] p-8 flex flex-col justify-between">
            <div>
              <span className="text-xs text-signal">{current.category}</span>
              {current.investor_specific && (
                <span className="ml-2 text-xs text-muted">· {current.investor_name}</span>
              )}
              <h2 className="mt-4 font-display text-2xl font-bold text-text">{current.question}</h2>
              {showAnswer && (
                <p className="mt-6 text-muted leading-relaxed">{current.answer}</p>
              )}
            </div>
            <div className="mt-8 flex items-center justify-between">
              <button
                onClick={() => { setCurrentIndex(Math.max(0, currentIndex - 1)); setShowAnswer(false); }}
                disabled={currentIndex === 0}
                className="btn-ghost disabled:opacity-30"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="flex gap-3">
                <button onClick={() => setShowAnswer(!showAnswer)} className="btn-secondary">
                  {showAnswer ? "Hide Answer" : "Show Answer"}
                </button>
                <button
                  onClick={() => { setCurrentIndex((currentIndex + 1) % qa.length); setShowAnswer(false); }}
                  className="btn-primary"
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
              <span className="text-sm text-muted">{currentIndex + 1} / {qa.length}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8">
          {qa.length === 0 ? (
            <div className="card p-12 text-center">
              <HelpCircle className="mx-auto h-12 w-12 text-muted" />
              <p className="mt-4 text-muted">Generate AI answers based on your company profile.</p>
              <p className="mt-2 text-xs text-muted">Includes general VC questions + investor-specific questions</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="mb-6">
                <h2 className="font-display text-lg font-bold text-text">Common VC Questions</h2>
                <p className="text-sm text-muted">{qa.length} questions prepared</p>
              </div>
              {qa.map((item) => (
                <div key={item.id} className="card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <span className="text-xs text-signal">{item.category}</span>
                      <h3 className="mt-1 font-medium text-text">{item.question}</h3>
                      <p className="mt-3 text-sm text-muted">{item.answer}</p>
                    </div>
                  </div>
                </div>
              ))}
              <div className="card p-5">
                <h3 className="font-display font-bold text-text mb-3">More questions to prepare</h3>
                <div className="flex flex-wrap gap-2">
                  {VC_QUESTIONS.slice(0, 10).map((q) => (
                    <span key={q} className="rounded border border-border bg-raised px-3 py-1 text-xs text-muted">{q}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
