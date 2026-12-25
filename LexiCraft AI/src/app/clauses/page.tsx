"use client";

import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { CLAUSE_LIBRARY } from "@/lib/documents";
import { Search, Plus } from "lucide-react";

export default function ClausesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [preview, setPreview] = useState<(typeof CLAUSE_LIBRARY)[0] | null>(null);

  const categories = Array.from(new Set(CLAUSE_LIBRARY.map((c) => c.category)));

  const filtered = CLAUSE_LIBRARY.filter((c) => {
    if (category && c.category !== category) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        c.explanation.toLowerCase().includes(q) ||
        c.tags.some((t) => t.includes(q))
      );
    }
    return true;
  });

  return (
    <AppLayout>
      <div className="p-8">
        <h1 className="font-serif text-3xl font-semibold text-parchment">Clause Library</h1>
        <p className="mt-1 text-muted">200+ pre-drafted clauses with plain-English explanations</p>

        <div className="mt-6 flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
            <input
              className="input-field pl-10"
              placeholder="Search clauses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="input-field w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-3">
            {filtered.map((clause) => (
              <button
                key={clause.id}
                onClick={() => setPreview(clause)}
                className={`card w-full p-4 text-left transition-all ${
                  preview?.id === clause.id ? "border-gold shadow-glow" : "hover:border-gold/50"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-serif text-lg text-parchment">{clause.title}</h3>
                    <span className="text-xs text-gold">{clause.category}</span>
                  </div>
                  <Plus className="shrink-0 text-muted" size={16} />
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-muted">{clause.explanation}</p>
              </button>
            ))}
          </div>

          {preview && (
            <div className="card sticky top-8 p-6">
              <h2 className="font-serif text-2xl text-parchment">{preview.title}</h2>
              <span className="text-xs text-gold">{preview.category}</span>

              <div className="mt-4">
                <h4 className="text-xs font-semibold uppercase text-gold">Plain English</h4>
                <p className="mt-2 text-sm leading-relaxed text-muted">{preview.explanation}</p>
              </div>

              <div className="gold-divider my-4" />

              <div className="legal-doc text-sm leading-relaxed">{preview.content}</div>

              <p className="mt-4 text-xs text-muted">
                Open a document in the editor to add this clause, or use &quot;Add a Clause&quot; in the assist panel.
              </p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
