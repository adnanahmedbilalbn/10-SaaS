"use client";

import { useState, useEffect } from "react";
import type { InvestorMatch, OutreachStatus } from "@/types";
import { OUTREACH_COLUMNS } from "@/lib/mock-data";
import { Mail, Send, Sparkles } from "lucide-react";

export default function OutreachPage() {
  const [investors, setInvestors] = useState<InvestorMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [generatingAll, setGeneratingAll] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editEmail, setEditEmail] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch("/api/outreach")
      .then((r) => r.json())
      .then((data) => {
        setInvestors(data.investors || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function generateAllEmails() {
    setGeneratingAll(true);
    const res = await fetch("/api/outreach/generate-all", { method: "POST" });
    const data = await res.json();
    if (data.investors) setInvestors(data.investors);
    setGeneratingAll(false);
  }

  async function updateStatus(investorId: string, status: OutreachStatus) {
    const res = await fetch("/api/outreach", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ investorId, status }),
    });
    const data = await res.json();
    if (data.investor) {
      setInvestors(investors.map((inv) => (inv.id === investorId ? data.investor : inv)));
    }
  }

  async function sendEmail(investorId: string) {
    setSending(true);
    await fetch("/api/outreach/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ investorId, email: editEmail }),
    });
    await updateStatus(investorId, "emailed");
    setSending(false);
    setSelectedId(null);
  }

  function handleDragStart(e: React.DragEvent, id: string) {
    e.dataTransfer.setData("investorId", id);
  }

  function handleDrop(e: React.DragEvent, status: OutreachStatus) {
    e.preventDefault();
    const id = e.dataTransfer.getData("investorId");
    if (id) updateStatus(id, status);
  }

  const selected = investors.find((i) => i.id === selectedId);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian">
        <p className="text-muted">Loading outreach hub...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian">
      <div className="border-b border-border px-8 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-text">Outreach Hub</h1>
            <p className="mt-1 text-sm text-muted">CRM for your investor pipeline — drag cards between columns</p>
          </div>
          <button onClick={generateAllEmails} disabled={generatingAll} className="btn-primary">
            <Sparkles size={16} className={generatingAll ? "animate-pulse" : ""} />
            {generatingAll ? "Generating..." : "Generate All Emails"}
          </button>
        </div>
      </div>

      <div className="flex gap-6 p-8 overflow-x-auto">
        {OUTREACH_COLUMNS.map((col) => {
          const colInvestors = investors.filter((i) => i.outreach_status === col.id);
          return (
            <div
              key={col.id}
              className="kanban-column min-w-[220px] flex-1"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, col.id as OutreachStatus)}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className={`text-sm font-semibold ${col.color}`}>{col.label}</h3>
                <span className="rounded bg-raised px-2 py-0.5 text-xs text-muted">{colInvestors.length}</span>
              </div>
              {colInvestors.map((inv) => (
                <div
                  key={inv.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, inv.id)}
                  onClick={() => {
                    setSelectedId(inv.id);
                    setEditEmail(inv.generated_email || "");
                  }}
                  className="kanban-card"
                >
                  <p className="text-sm font-medium text-text">{inv.name}</p>
                  <p className="text-xs text-muted">{inv.fund}</p>
                  <div className="match-bar mt-2">
                    <div className="match-bar-fill h-1" style={{ width: `${inv.match_score}%` }} />
                  </div>
                  {inv.generated_email && (
                    <Mail size={12} className="mt-2 text-signal" />
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="card w-full max-w-lg p-6">
            <h3 className="font-display text-lg font-bold text-text">
              Email to {selected.name}
            </h3>
            <p className="text-sm text-muted">{selected.fund}</p>
            <textarea
              className="input-field mt-4 min-h-[200px]"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              placeholder="Generate or write your email..."
            />
            <div className="mt-2 text-xs text-muted">
              Follow-ups auto-scheduled: Day 7 · Day 14
            </div>
            <div className="mt-4 flex gap-3">
              <button onClick={() => setSelectedId(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={() => sendEmail(selected.id)} disabled={sending || !editEmail} className="btn-primary flex-1">
                <Send size={14} /> {sending ? "Sending..." : "Send via Resend"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
