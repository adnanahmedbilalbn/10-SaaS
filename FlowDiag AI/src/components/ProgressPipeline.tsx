"use client";

import type { ProcessingStep } from "@/types";
import { Check, Loader2 } from "lucide-react";

interface ProgressPipelineProps {
  steps: ProcessingStep[];
}

export function ProgressPipeline({ steps }: ProgressPipelineProps) {
  return (
    <div className="space-y-4">
      {steps.map((step) => (
        <div key={step.id} className="card p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {step.status === "done" ? (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/20">
                  <Check size={14} className="text-accent" />
                </div>
              ) : step.status === "active" ? (
                <Loader2 size={20} className="animate-spin text-accent" />
              ) : (
                <div className="h-6 w-6 rounded-full border border-border" />
              )}
              <span className={`text-sm font-medium ${step.status === "pending" ? "text-muted" : "text-ink"}`}>
                Step {step.id}: {step.label}
              </span>
            </div>
            {step.status !== "pending" && (
              <span className="font-mono text-xs text-accent">{step.progress}%</span>
            )}
          </div>
          {step.status !== "pending" && (
            <div className="h-1.5 overflow-hidden rounded-full bg-navy">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${step.progress}%` }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
