"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { DOCUMENT_TEMPLATES, CATEGORY_META, getPopularTemplates } from "@/lib/documents";
import type { DocumentCategory } from "@/types";
import { Briefcase, Users, Building2, Home, Globe, Search, ArrowRight } from "lucide-react";

const iconMap = { Briefcase, Users, Building2, Home, Globe };

export function NewDocumentContent() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<DocumentCategory | "all">("all");
  const popular = getPopularTemplates();

  const filtered = useMemo(() => {
    return DOCUMENT_TEMPLATES.filter((t) => {
      const matchSearch =
        !search ||
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.description.toLowerCase().includes(search.toLowerCase());
      const matchCat = category === "all" || t.category === category;
      return matchSearch && matchCat;
    });
  }, [search, category]);

  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl font-semibold text-parchment">Create New Document</h1>
      <p className="mt-1 text-muted">Select a document type to begin the interview</p>

      <div className="relative mt-6 max-w-xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
        <input
          className="input-field pl-11"
          placeholder="Find a document type..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gold">Popular Today</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {popular.map((t) => (
            <Link
              key={t.id}
              href={`/create/${t.id}`}
              className="card card-hover flex items-center gap-2 px-4 py-2 text-sm text-parchment"
            >
              {t.name} <ArrowRight size={14} className="text-gold" />
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <button
          onClick={() => setCategory("all")}
          className={`rounded-card px-4 py-2 text-sm transition-colors ${category === "all" ? "bg-gold/20 text-gold" : "text-muted hover:text-parchment"}`}
        >
          All
        </button>
        {(Object.entries(CATEGORY_META) as [DocumentCategory, { label: string; icon: string }][]).map(
          ([key, meta]) => {
            const Icon = iconMap[meta.icon as keyof typeof iconMap];
            return (
              <button
                key={key}
                onClick={() => setCategory(key)}
                className={`flex items-center gap-2 rounded-card px-4 py-2 text-sm transition-colors ${
                  category === key ? "bg-gold/20 text-gold" : "text-muted hover:text-parchment"
                }`}
              >
                <Icon size={14} /> {meta.label}
              </button>
            );
          }
        )}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => {
          const meta = CATEGORY_META[t.category];
          const Icon = iconMap[meta.icon as keyof typeof iconMap];
          return (
            <Link key={t.id} href={`/create/${t.id}`} className="card card-hover group p-6">
              <Icon className="text-gold transition-transform group-hover:scale-110" size={24} />
              <h3 className="mt-3 font-serif text-lg text-parchment">{t.name}</h3>
              <p className="mt-1 text-sm text-muted">{t.description}</p>
              <span className="mt-3 inline-block text-xs text-gold">{meta.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
