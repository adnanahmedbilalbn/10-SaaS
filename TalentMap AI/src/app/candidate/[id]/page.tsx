"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import { MatchScore } from "@/components/candidates/MatchScore";
import type { Candidate } from "@/types";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area,
} from "recharts";
import { Mail, ArrowLeft, Github, Linkedin, GraduationCap } from "lucide-react";

export default function CandidateProfilePage() {
  const params = useParams();
  const candidateId = params.id as string;
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [tab, setTab] = useState<"github" | "linkedin" | "research" | "assessment">("github");

  useEffect(() => {
    fetch(`/api/candidates?id=${candidateId}`)
      .then((r) => r.json())
      .then((d) => {
        setCandidate(d.candidate);
        if (d.candidate?.source === "academic") setTab("research");
        else if (d.candidate?.source === "linkedin") setTab("linkedin");
      });
  }, [candidateId]);

  if (!candidate) {
    return (
      <AppLayout>
        <div className="p-8 text-muted">Loading candidate profile...</div>
      </AppLayout>
    );
  }

  const tabs = [
    ...(candidate.github_data ? [{ id: "github" as const, label: "GitHub", icon: Github }] : []),
    ...(candidate.linkedin_data ? [{ id: "linkedin" as const, label: "LinkedIn", icon: Linkedin }] : []),
    ...(candidate.research_data ? [{ id: "research" as const, label: "Research", icon: GraduationCap }] : []),
    { id: "assessment" as const, label: "AI Assessment", icon: Mail },
  ];

  return (
    <AppLayout>
      <div className="p-8">
        <Link href={`/search/${candidate.search_id}`} className="btn-ghost mb-6 text-sm">
          <ArrowLeft size={14} /> Back to pipeline
        </Link>

        <div className="card p-6">
          <div className="flex items-start gap-6">
            {candidate.photo_url ? (
              <img src={candidate.photo_url} alt={candidate.name} className="h-20 w-20 rounded-full object-cover" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-raised text-2xl font-bold text-citrus">
                {candidate.name.charAt(0)}
              </div>
            )}
            <div className="flex-1">
              <h1 className="heading-display text-2xl font-bold text-text">{candidate.name}</h1>
              <p className="text-muted">{candidate.current_role} · {candidate.company}</p>
              <p className="text-sm text-muted">{candidate.location}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {candidate.email && <span className="skill-tag">{candidate.email}</span>}
                {candidate.github_url && <a href={candidate.github_url} className="skill-tag hover:text-citrus">GitHub</a>}
                {candidate.linkedin_url && <a href={candidate.linkedin_url} className="skill-tag hover:text-citrus">LinkedIn</a>}
              </div>
            </div>
            <MatchScore score={candidate.match_score} size={64} />
          </div>
        </div>

        <div className="mt-6 flex gap-2 border-b border-border">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm ${
                tab === t.id ? "border-citrus text-citrus" : "border-transparent text-muted hover:text-text"
              }`}
            >
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {tab === "github" && candidate.github_data && (
            <div className="space-y-6">
              <div className="card p-6">
                <h3 className="font-semibold text-text">Languages by Commit Count</h3>
                <div className="mt-4 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={candidate.github_data.languages}>
                      <XAxis dataKey="name" stroke="#737373" fontSize={12} />
                      <YAxis stroke="#737373" fontSize={12} />
                      <Tooltip contentStyle={{ background: "#1E1E1E", border: "1px solid #333" }} />
                      <Bar dataKey="commits" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="card p-6">
                <h3 className="font-semibold text-text">Most Starred Projects</h3>
                <div className="mt-4 space-y-3">
                  {candidate.github_data.top_repos.map((repo) => (
                    <div key={repo.name} className="border-b border-border pb-3 last:border-0">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-citrus">{repo.name}</span>
                        <span className="text-xs text-muted">{repo.stars} stars</span>
                      </div>
                      <p className="mt-1 text-sm text-muted">{repo.description}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card p-6">
                <h3 className="font-semibold text-text">Contribution Activity (12 months)</h3>
                <div className="mt-4 h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={candidate.github_data.contribution_activity}>
                      <XAxis dataKey="month" stroke="#737373" fontSize={12} />
                      <YAxis stroke="#737373" fontSize={12} />
                      <Tooltip contentStyle={{ background: "#1E1E1E", border: "1px solid #333" }} />
                      <Area type="monotone" dataKey="commits" stroke="#F59E0B" fill="rgba(245,158,11,0.15)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="card p-6">
                <h3 className="font-semibold text-text">Claude Analysis</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{candidate.github_data.claude_analysis}</p>
              </div>
            </div>
          )}

          {tab === "linkedin" && candidate.linkedin_data && (
            <div className="space-y-6">
              <div className="card p-6">
                <h3 className="font-semibold text-text">Career Progression</h3>
                <div className="mt-4 space-y-4">
                  {candidate.linkedin_data.career.map((c, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-citrus/10 text-xs font-bold text-citrus">
                        {i + 1}
                      </div>
                      <div>
                        <div className="font-medium text-text">{c.role}</div>
                        <div className="text-sm text-muted">{c.company} · {c.duration}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card p-6">
                <h3 className="font-semibold text-text">Education</h3>
                {candidate.linkedin_data.education.map((e, i) => (
                  <div key={i} className="mt-3 text-sm">
                    <div className="text-text">{e.degree}</div>
                    <div className="text-muted">{e.school} · {e.year}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "research" && candidate.research_data && (
            <div className="space-y-6">
              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-text">Publications</h3>
                  <span className="text-sm text-citrus">{candidate.research_data.total_citations.toLocaleString()} citations</span>
                </div>
                <div className="mt-4 space-y-3">
                  {candidate.research_data.publications.map((p, i) => (
                    <div key={i} className="border-b border-border pb-3">
                      <div className="text-sm font-medium text-text">{p.title}</div>
                      <div className="text-xs text-muted">{p.journal} · {p.year} · {p.citations} citations</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "assessment" && candidate.ai_assessment && (
            <div className="space-y-6">
              <div className="card p-6">
                <h3 className="font-semibold text-text">Overall Fit</h3>
                <p className="mt-3 text-sm text-muted">{candidate.ai_assessment.fit_summary}</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="card p-6">
                  <h3 className="font-semibold text-citrus">Strengths</h3>
                  <ul className="mt-3 space-y-2">
                    {candidate.ai_assessment.strengths.map((s, i) => (
                      <li key={i} className="flex gap-2 text-sm text-muted">
                        <span className="text-citrus">+</span> {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card p-6">
                  <h3 className="font-semibold text-muted">Potential Gaps</h3>
                  <ul className="mt-3 space-y-2">
                    {candidate.ai_assessment.gaps.map((g, i) => (
                      <li key={i} className="flex gap-2 text-sm text-muted">
                        <span>−</span> {g}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="card p-6">
                <h3 className="font-semibold text-text">Suggested Conversation Topics</h3>
                <ul className="mt-3 space-y-2">
                  {candidate.ai_assessment.conversation_topics.map((t, i) => (
                    <li key={i} className="text-sm text-muted">• {t}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 flex gap-3">
          <Link href={`/outreach/${candidate.id}`} className="btn-primary">
            <Mail size={16} /> Generate Outreach
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
