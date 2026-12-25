"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import type { Candidate } from "@/types";
import { ArrowLeft, Send, RefreshCw } from "lucide-react";

export default function OutreachPage() {
  const params = useParams();
  const candidateId = params.candidateId as string;
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    fetch(`/api/candidates?id=${candidateId}`)
      .then((r) => r.json())
      .then((d) => {
        setCandidate(d.candidate);
        setSubject(`Re: Opportunity — ${d.candidate?.current_role || "Role"}`);
      });
    setLoading(true);
    fetch(`/api/outreach?candidate_id=${candidateId}`)
      .then((r) => r.json())
      .then((d) => {
        setEmail(d.email || "");
        setLoading(false);
      });
  }, [candidateId]);

  async function generateEmail() {
    setLoading(true);
    const res = await fetch(`/api/outreach?candidate_id=${candidateId}`);
    const data = await res.json();
    setEmail(data.email || "");
    setLoading(false);
  }

  async function handleSend() {
    setSending(true);
    const res = await fetch("/api/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ candidate_id: candidateId, subject, body: email, send: true }),
    });
    if (res.ok) setSent(true);
    setSending(false);
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl p-8">
        <Link href={`/candidate/${candidateId}`} className="btn-ghost mb-6 text-sm">
          <ArrowLeft size={14} /> Back to profile
        </Link>

        <h1 className="heading-display text-2xl font-bold text-text">Outreach Writer</h1>
        {candidate && (
          <p className="mt-1 text-sm text-muted">
            Personalized email for {candidate.name} · {candidate.current_role}
          </p>
        )}

        <div className="mt-8 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs text-muted">Subject</label>
            <input
              className="input-field"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs text-muted">Email Body</label>
              <button onClick={generateEmail} disabled={loading} className="btn-ghost text-xs">
                <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> Regenerate
              </button>
            </div>
            <textarea
              className="input-field min-h-[240px] resize-y font-sans leading-relaxed"
              value={loading ? "Generating personalized outreach..." : email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          {sent ? (
            <div className="rounded-card border border-citrus/30 bg-citrus/10 px-4 py-3 text-sm text-citrus">
              Email sent successfully via Resend!
            </div>
          ) : (
            <button onClick={handleSend} disabled={sending || !email} className="btn-primary w-full">
              <Send size={16} /> {sending ? "Sending..." : "Send via Resend"}
            </button>
          )}
        </div>

        <div className="card mt-8 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-citrus">Outreach Rules Applied</h3>
          <ul className="mt-2 space-y-1 text-xs text-muted">
            <li>✓ References one specific project or contribution</li>
            <li>✓ Explains role relevance to their background</li>
            <li>✓ 3–4 sentences, ends with easy question</li>
            <li>✓ No generic &ldquo;I hope this finds you well&rdquo;</li>
          </ul>
        </div>
      </div>
    </AppLayout>
  );
}
