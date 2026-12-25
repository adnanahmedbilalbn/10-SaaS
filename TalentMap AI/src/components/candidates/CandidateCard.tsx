"use client";

import { useState } from "react";
import Link from "next/link";
import type { Candidate } from "@/types";
import { MatchScore } from "./MatchScore";
import { Mail, ExternalLink, SkipForward, User, Github, GraduationCap } from "lucide-react";

const sourceIcons = {
  github: Github,
  linkedin: User,
  academic: GraduationCap,
};

const statusLabels: Record<string, string> = {
  sourced: "Not contacted",
  reviewed: "Reviewed",
  emailed: "Emailed",
  replied: "Replied",
  interview: "Interview",
  offer: "Offer",
  closed: "Closed",
  declined: "Declined",
  skipped: "Skipped",
};

export function CandidateCard({
  candidate,
  onSkip,
  onStatusChange,
}: {
  candidate: Candidate;
  onSkip?: (id: string) => void;
  onStatusChange?: (id: string, status: string) => void;
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const SourceIcon = sourceIcons[candidate.source];

  return (
    <div className="candidate-card card-hover">
      <div className="flex items-start gap-4">
        <div className="relative">
          {candidate.photo_url ? (
            <img
              src={candidate.photo_url}
              alt={candidate.name}
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-lg font-bold text-citrus">
              {candidate.name.charAt(0)}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-text">{candidate.name}</h3>
              <p className="text-sm text-muted">
                {candidate.current_role} · {candidate.company}
              </p>
            </div>
            <div
              className="relative shrink-0"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
            >
              <MatchScore score={candidate.match_score} />
              {showTooltip && (
                <div className="absolute right-0 top-full z-10 mt-2 w-72 rounded-card border border-border bg-surface-raised p-3 text-xs text-muted shadow-card">
                  {candidate.match_explanation}
                </div>
              )}
            </div>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <span className="flex items-center gap-1 text-xs text-muted">
              <SourceIcon size={12} className="text-citrus" />
              {candidate.source.charAt(0).toUpperCase() + candidate.source.slice(1)}
            </span>
            <span className="text-xs text-border">·</span>
            <span className="text-xs text-muted">{candidate.location}</span>
          </div>

          <ul className="mt-3 space-y-1">
            {candidate.signal_bullets.slice(0, 3).map((bullet, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-muted">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-citrus" />
                {bullet}
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-wrap gap-1">
            {candidate.skills.slice(0, 4).map((skill) => (
              <span key={skill} className="skill-tag">{skill}</span>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-3 text-xs text-muted">
            {candidate.email && <span>✉ {candidate.email}</span>}
            {candidate.github_url && <span>GitHub</span>}
            {candidate.linkedin_url && <span>LinkedIn</span>}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
            <select
              value={candidate.status}
              onChange={(e) => onStatusChange?.(candidate.id, e.target.value)}
              className="rounded border border-border bg-slate px-2 py-1 text-xs text-muted"
            >
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <Link href={`/candidate/${candidate.id}`} className="btn-ghost text-xs">
                <ExternalLink size={12} /> View profile
              </Link>
              <Link href={`/outreach/${candidate.id}`} className="btn-primary px-3 py-1.5 text-xs">
                <Mail size={12} /> Generate email
              </Link>
              <button
                onClick={() => onSkip?.(candidate.id)}
                className="btn-ghost text-xs text-muted"
              >
                <SkipForward size={12} /> Skip
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
