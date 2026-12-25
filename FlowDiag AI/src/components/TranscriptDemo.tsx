"use client";

import { useEffect, useState } from "react";
import { FileText, GitBranch, ArrowRight } from "lucide-react";

const transcriptLines = [
  { speaker: "Sarah", text: "Users are dropping off at payment..." },
  { speaker: "Marcus", text: "Guest checkout should be P0" },
  { speaker: "Priya", text: "Add Apple Pay and Google Pay" },
];

const specOutput = [
  { type: "req", id: "REQ-001", text: "Enable guest checkout", priority: "P0" },
  { type: "req", id: "REQ-002", text: "Stripe payment integration", priority: "P0" },
  { type: "story", id: "US-001", text: "As a buyer, I want guest checkout..." },
  { type: "flow", id: "FLOW", text: "Checkout → Payment → Confirm" },
];

export function TranscriptDemo() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhase((p) => (p + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative mx-auto max-w-4xl">
      <div className="card overflow-hidden shadow-glow-lg">
        <div className="flex items-center gap-2 border-b border-border bg-navy px-4 py-3">
          <div className="h-2.5 w-2.5 rounded-full bg-accent opacity-60" />
          <div className="h-2.5 w-2.5 rounded-full bg-border" />
          <div className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="ml-2 font-mono text-xs text-muted">flowdiag-demo.tsx</span>
        </div>

        <div className="grid min-h-[320px] md:grid-cols-[1fr_auto_1fr]">
          {/* Transcript side */}
          <div className={`p-5 transition-opacity duration-700 ${phase >= 1 ? "opacity-100" : "opacity-40"}`}>
            <div className="mb-3 flex items-center gap-2">
              <FileText size={14} className="text-accent" />
              <span className="font-mono text-xs text-muted">TRANSCRIPT</span>
            </div>
            <div className="space-y-3">
              {transcriptLines.map((line, i) => (
                <div
                  key={i}
                  className={`transition-all duration-500 ${phase >= 1 && i <= phase - 1 ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0"}`}
                  style={{ transitionDelay: `${i * 200}ms` }}
                >
                  <span className="font-mono text-xs text-accent">{line.speaker}:</span>
                  <p className="mt-0.5 text-sm text-ink">{line.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Arrow / transform */}
          <div className="flex items-center justify-center px-4 py-6 md:py-0">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface transition-all duration-700 ${
                phase >= 2 ? "border-accent shadow-glow animate-pulse" : ""
              }`}
            >
              <ArrowRight
                size={20}
                className={`text-accent transition-transform duration-700 ${phase >= 2 ? "rotate-0" : "-rotate-90"}`}
              />
            </div>
          </div>

          {/* Spec output side */}
          <div className={`p-5 transition-opacity duration-700 ${phase >= 2 ? "opacity-100" : "opacity-40"}`}>
            <div className="mb-3 flex items-center gap-2">
              <GitBranch size={14} className="text-accent" />
              <span className="font-mono text-xs text-muted">GENERATED SPEC</span>
            </div>
            <div className="space-y-2">
              {specOutput.map((item, i) => (
                <div
                  key={item.id}
                  className={`rounded-card border border-border bg-navy p-3 transition-all duration-500 ${
                    phase >= 3 && i <= phase - 3 ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0"
                  }`}
                  style={{ transitionDelay: `${i * 150}ms` }}
                >
                  <div className="flex items-center gap-2">
                    <span className="req-id">{item.id}</span>
                    {"priority" in item && (
                      <span className="priority-p0">{item.priority}</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-ink">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Progress dots */}
      <div className="mt-4 flex justify-center gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              phase === i ? "w-8 bg-accent" : "w-1.5 bg-border"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
