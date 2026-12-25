"use client";

import Link from "next/link";
import type { PriorityAction } from "@/types";
import { AlertTriangle } from "lucide-react";

export function PriorityActions({ actions }: { actions: PriorityAction[] }) {
  return (
    <div className="business-card">
      <h2 className="font-display text-lg font-semibold text-text">Today&apos;s Priority Actions</h2>
      <ol className="mt-4 space-y-4">
        {actions.map((action) => (
          <li key={action.id} className="flex gap-3">
            <span className="priority-number">{action.priority}</span>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-text">{action.title}</span>
                {action.urgent && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber/15 px-2 py-0.5 text-[10px] font-semibold text-amber">
                    <AlertTriangle size={10} /> URGENT
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted">{action.description}</p>
              {action.action_label && (
                <Link
                  href={action.priority <= 2 ? "/reviews" : action.priority === 3 ? "/intelligence" : "/intelligence"}
                  className="mt-2 inline-block text-xs font-semibold text-amber hover:text-amber-hover"
                >
                  {action.action_label} →
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
