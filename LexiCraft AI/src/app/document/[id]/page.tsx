"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import type { LegalDocument, DocumentSection } from "@/types";
import {
  ArrowLeft,
  Loader2,
  HelpCircle,
  Shield,
  Heart,
  Plus,
  Gavel,
  AlertTriangle,
  Send,
} from "lucide-react";

export default function DocumentEditorPage({ params }: { params: { id: string } }) {
  const [doc, setDoc] = useState<LegalDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [selectedClause, setSelectedClause] = useState<string>("");
  const [explanation, setExplanation] = useState("");
  const [assistLoading, setAssistLoading] = useState(false);
  const [caseLaw, setCaseLaw] = useState<Array<{ case_name: string; snippet: string; url: string }>>([]);
  const [newClauseDesc, setNewClauseDesc] = useState("");

  const loadDoc = useCallback(async () => {
    const res = await fetch(`/api/documents/${params.id}`);
    const data = await res.json();
    if (data.document) {
      setDoc(data.document);
      if (data.document.sections?.[0]) {
        setActiveSection(data.document.sections[0].id);
      }
    }
    setLoading(false);
  }, [params.id]);

  useEffect(() => { loadDoc(); }, [loadDoc]);

  async function saveSections(sections: DocumentSection[]) {
    if (!doc) return;
    const res = await fetch(`/api/documents/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sections }),
    });
    const data = await res.json();
    if (data.document) setDoc(data.document);
  }

  function updateSectionContent(sectionId: string, content: string) {
    if (!doc) return;
    const sections = doc.sections.map((s) =>
      s.id === sectionId ? { ...s, content } : s
    );
    setDoc({ ...doc, sections });
  }

  async function handleExplain(clauseText: string) {
    if (!doc) return;
    setSelectedClause(clauseText);
    setAssistLoading(true);
    const res = await fetch("/api/explain-clause", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clause: clauseText, document_type: doc.type }),
    });
    const data = await res.json();
    setExplanation(data.explanation || "");
    setAssistLoading(false);
  }

  async function handleImprove(mode: "stronger" | "friendlier") {
    if (!doc || !selectedClause) return;
    setAssistLoading(true);
    const res = await fetch("/api/improve-clause", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clause: selectedClause, improvement: mode, document_type: doc.type }),
    });
    const data = await res.json();
    if (data.clause && activeSection) {
      const sections = doc.sections.map((s) =>
        s.id === activeSection ? { ...s, content: data.clause } : s
      );
      setDoc({ ...doc, sections });
      await saveSections(sections);
    }
    setAssistLoading(false);
  }

  async function handleAddClause() {
    if (!doc || !newClauseDesc) return;
    setAssistLoading(true);
    const res = await fetch("/api/improve-clause", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        improvement: "custom",
        custom_instruction: newClauseDesc,
        document_type: doc.type,
        jurisdiction: doc.jurisdiction,
        clause: "",
      }),
    });
    const data = await res.json();
    if (data.clause) {
      const newSection: DocumentSection = {
        id: `s${doc.sections.length + 1}`,
        title: "Additional Clause",
        content: data.clause,
        confidence: "medium",
      };
      const sections = [...doc.sections, newSection];
      setDoc({ ...doc, sections });
      await saveSections(sections);
      setNewClauseDesc("");
    }
    setAssistLoading(false);
  }

  async function handleCaseLaw() {
    if (!doc) return;
    setAssistLoading(true);
    const query = selectedClause.slice(0, 100) || doc.type;
    const res = await fetch(`/api/case-law/${encodeURIComponent(doc.jurisdiction)}/${encodeURIComponent(query)}`);
    const data = await res.json();
    setCaseLaw(data.results || []);
    setAssistLoading(false);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-iron">
        <Loader2 className="animate-spin text-gold" size={40} />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-iron">
        <p className="text-muted">Document not found</p>
      </div>
    );
  }

  const activeSec = doc.sections.find((s) => s.id === activeSection);

  return (
    <div className="flex h-screen flex-col bg-iron">
      <header className="flex items-center justify-between border-b border-border px-6 py-3">
        <div className="flex items-center gap-4">
          <Link href="/vault" className="btn-ghost gap-2"><ArrowLeft size={16} /> Vault</Link>
          <div>
            <h1 className="font-serif text-lg text-parchment">{doc.name}</h1>
            <p className="text-xs text-muted">{doc.type} · {doc.jurisdiction} · <span className={`capitalize status-${doc.status}`}>{doc.status}</span></p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => activeSec && saveSections(doc.sections)}
            className="btn-secondary text-sm"
          >
            Save
          </button>
          <Link href={`/sign/${doc.id}`} className="btn-primary gap-2 text-sm">
            <Send size={14} /> Send for Signature
          </Link>
        </div>
      </header>

      <div className="disclaimer-banner mx-6 mt-3 text-xs">
        This document was AI-generated and should be reviewed by a licensed attorney before execution.
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: Outline */}
        <aside className="w-1/4 overflow-y-auto border-r border-border p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gold">Document Outline</h3>
          <nav className="mt-4 space-y-1">
            {doc.sections.map((s, i) => (
              <button
                key={s.id}
                onClick={() => { setActiveSection(s.id); setSelectedClause(s.content); }}
                className={`block w-full rounded-card px-3 py-2 text-left text-sm transition-colors ${
                  activeSection === s.id ? "nav-active" : "text-muted hover:text-parchment"
                }`}
              >
                {i + 1}. {s.title}
              </button>
            ))}
          </nav>
        </aside>

        {/* Center: Document */}
        <main className="w-1/2 overflow-y-auto p-8">
          {activeSec ? (
            <article className="legal-doc mx-auto max-w-2xl">
              <h2 className="mb-6 font-serif text-2xl font-semibold text-gold">{activeSec.title}</h2>
              <div
                contentEditable
                suppressContentEditableWarning
                className={`min-h-[200px] whitespace-pre-wrap outline-none ${activeSec.confidence ? "clause-confidence" : ""}`}
                onBlur={(e) => updateSectionContent(activeSec.id, e.currentTarget.textContent || "")}
                onClick={() => setSelectedClause(activeSec.content)}
              >
                {activeSec.content}
              </div>
            </article>
          ) : (
            <p className="text-muted">Select a section from the outline</p>
          )}
        </main>

        {/* Right: Assist */}
        <aside className="w-1/4 overflow-y-auto border-l border-border p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gold">AI Assist</h3>

          <div className="mt-4 space-y-2">
            <button
              onClick={() => activeSec && handleExplain(activeSec.content)}
              disabled={assistLoading}
              className="btn-secondary w-full justify-start gap-2 text-sm"
            >
              <HelpCircle size={14} /> What does this mean?
            </button>
            <button
              onClick={() => handleImprove("stronger")}
              disabled={assistLoading || !selectedClause}
              className="btn-secondary w-full justify-start gap-2 text-sm"
            >
              <Shield size={14} /> Make it stronger
            </button>
            <button
              onClick={() => handleImprove("friendlier")}
              disabled={assistLoading || !selectedClause}
              className="btn-secondary w-full justify-start gap-2 text-sm"
            >
              <Heart size={14} /> Make it friendlier
            </button>
            <button
              onClick={handleCaseLaw}
              disabled={assistLoading}
              className="btn-secondary w-full justify-start gap-2 text-sm"
            >
              <Gavel size={14} /> See relevant cases
            </button>
          </div>

          {explanation && (
            <div className="card mt-4 p-4">
              <h4 className="text-xs font-semibold text-gold">Plain English</h4>
              <p className="mt-2 text-sm leading-relaxed text-muted">{explanation}</p>
            </div>
          )}

          {caseLaw.length > 0 && (
            <div className="mt-4 space-y-3">
              <h4 className="text-xs font-semibold text-gold">Case Law References</h4>
              {caseLaw.map((c, i) => (
                <a key={i} href={c.url} target="_blank" rel="noopener noreferrer" className="card block p-3 hover:border-gold/50">
                  <div className="text-sm font-medium text-parchment">{c.case_name}</div>
                  <p className="mt-1 text-xs text-muted">{c.snippet}</p>
                </a>
              ))}
            </div>
          )}

          {doc.risk_flags.length > 0 && (
            <div className="mt-4">
              <h4 className="flex items-center gap-1 text-xs font-semibold text-gold">
                <AlertTriangle size={12} /> Risk Flags
              </h4>
              {doc.risk_flags.map((flag, i) => (
                <div key={i} className="mt-2 rounded-card border border-gold/30 bg-gold/5 p-3 text-xs text-muted">
                  {flag}
                </div>
              ))}
            </div>
          )}

          <div className="mt-6">
            <h4 className="text-xs font-semibold text-gold">Add a Clause</h4>
            <textarea
              className="input-field mt-2 min-h-[80px] text-sm"
              placeholder="Describe the clause you need..."
              value={newClauseDesc}
              onChange={(e) => setNewClauseDesc(e.target.value)}
            />
            <button
              onClick={handleAddClause}
              disabled={assistLoading || !newClauseDesc}
              className="btn-primary mt-2 w-full gap-2 text-sm"
            >
              {assistLoading ? <Loader2 className="animate-spin" size={14} /> : <Plus size={14} />}
              Draft Clause
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
