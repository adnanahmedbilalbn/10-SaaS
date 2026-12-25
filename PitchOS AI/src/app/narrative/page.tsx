"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { NarrativeSection } from "@/types";
import { RefreshCw, MessageSquare, ArrowRight, ChevronDown, ChevronUp } from "lucide-react";

export default function NarrativePage() {
  const [sections, setSections] = useState<NarrativeSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState<string | null>(null);
  const [critique, setCritique] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/narrative")
      .then((r) => r.json())
      .then((data) => {
        setSections(data.narrative || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function regenerate(id: string, direction: "bolder" | "conservative" | "specific") {
    setRegenerating(id);
    const res = await fetch("/api/narrative", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sectionId: id, direction }),
    });
    const data = await res.json();
    if (data.content) {
      setSections(sections.map((s) => (s.id === id ? { ...s, content: data.content } : s)));
    }
    setRegenerating(null);
  }

  async function askFeedback(id: string) {
    const res = await fetch("/api/narrative", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sectionId: id, critique: true }),
    });
    const data = await res.json();
    if (data.critique) {
      setCritique({ ...critique, [id]: data.critique });
      setExpanded({ ...expanded, [id]: true });
    }
  }

  function updateContent(id: string, content: string) {
    setSections(sections.map((s) => (s.id === id ? { ...s, content } : s)));
  }

  async function saveSection(id: string) {
    const section = sections.find((s) => s.id === id);
    if (!section) return;
    await fetch("/api/narrative", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sections }),
    });
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian">
        <p className="text-muted">Generating your investor narrative...</p>
      </div>
    );
  }

  if (sections.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian gap-4">
        <p className="text-muted">Complete the intake first to generate your narrative.</p>
        <Link href="/intake" className="btn-primary">Start Intake</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian">
      <div className="border-b border-border px-8 py-6">
        <h1 className="font-display text-2xl font-bold text-text">Investor Narrative</h1>
        <p className="mt-1 text-sm text-muted">Edit, regenerate, or get VC feedback on each section</p>
      </div>
      <div className="mx-auto max-w-4xl space-y-6 p-8">
        {sections.map((section) => (
          <div key={section.id} className="card p-6">
            <h3 className="font-display text-lg font-bold text-signal">{section.title}</h3>
            <textarea
              className="input-field mt-4 min-h-[120px] resize-y"
              value={section.content}
              onChange={(e) => updateContent(section.id, e.target.value)}
              onBlur={() => saveSection(section.id)}
            />
            <div className="mt-4 flex flex-wrap gap-2">
              {(["bolder", "conservative", "specific"] as const).map((dir) => (
                <button
                  key={dir}
                  onClick={() => regenerate(section.id, dir)}
                  disabled={regenerating === section.id}
                  className="btn-secondary text-xs py-1.5 px-3"
                >
                  <RefreshCw size={12} className={regenerating === section.id ? "animate-spin" : ""} />
                  {dir.charAt(0).toUpperCase() + dir.slice(1)}
                </button>
              ))}
              <button onClick={() => askFeedback(section.id)} className="btn-secondary text-xs py-1.5 px-3">
                <MessageSquare size={12} /> Ask for Feedback
              </button>
            </div>
            {critique[section.id] && (
              <div className="mt-4 rounded-card border border-border bg-raised p-4">
                <button
                  className="flex w-full items-center justify-between text-sm font-medium text-signal"
                  onClick={() => setExpanded({ ...expanded, [section.id]: !expanded[section.id] })}
                >
                  VC Critique
                  {expanded[section.id] ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {expanded[section.id] && (
                  <p className="mt-3 text-sm text-muted whitespace-pre-wrap">{critique[section.id]}</p>
                )}
              </div>
            )}
          </div>
        ))}
        <div className="flex justify-end pt-4">
          <Link href="/investors" className="btn-primary">
            Match Investors <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
