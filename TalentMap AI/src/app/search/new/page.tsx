"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/AppLayout";
import { TagInput } from "@/components/candidates/TagInput";
import type { SeniorityLevel, CompanyType } from "@/types";
import { Search } from "lucide-react";

const SENIORITY: SeniorityLevel[] = ["junior", "mid", "senior", "staff", "principal", "executive"];
const COMPANY_TYPES: CompanyType[] = ["startup", "enterprise", "agency", "research"];
const INDUSTRIES = ["tech", "finance", "healthcare", "ai", "fintech", "biotech", "defense"];

export default function NewSearchPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    seniority: "senior" as SeniorityLevel,
    skills_required: [] as string[],
    skills_nice: [] as string[],
    years_min: 3,
    years_max: 10,
    company_types: ["startup"] as CompanyType[],
    industries: ["tech"] as string[],
    target_companies: [] as string[],
    academic_required: false,
    source_github: true,
    source_linkedin: true,
    source_academic: false,
  });
  const [companyInput, setCompanyInput] = useState("");

  function toggleArrayItem<T>(arr: T[], item: T): T[] {
    return arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (res.ok) {
      router.push(`/search/${data.search.id}`);
    } else {
      alert(data.error || "Failed to create search");
      setLoading(false);
    }
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl p-8">
        <h1 className="heading-display text-3xl font-bold text-text">New Candidate Search</h1>
        <p className="mt-1 text-sm text-muted">Define your ideal candidate profile</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-10">
          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-citrus">Role Basics</h2>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs text-muted">Job Title</label>
                <input
                  className="input-field"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Senior ML Engineer"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-muted">Seniority Level</label>
                <select
                  className="input-field"
                  value={form.seniority}
                  onChange={(e) => setForm({ ...form, seniority: e.target.value as SeniorityLevel })}
                >
                  {SENIORITY.map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-muted">Skills Required</label>
                <TagInput
                  tags={form.skills_required}
                  onChange={(tags) => setForm({ ...form, skills_required: tags })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-muted">Skills Nice-to-Have</label>
                <TagInput
                  tags={form.skills_nice}
                  onChange={(tags) => setForm({ ...form, skills_nice: tags })}
                  placeholder="Optional skills"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs text-muted">Min Years Experience</label>
                  <input
                    type="number"
                    className="input-field"
                    value={form.years_min}
                    onChange={(e) => setForm({ ...form, years_min: +e.target.value })}
                    min={0}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-muted">Max Years Experience</label>
                  <input
                    type="number"
                    className="input-field"
                    value={form.years_max}
                    onChange={(e) => setForm({ ...form, years_max: +e.target.value })}
                    min={0}
                  />
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-citrus">Background Signals</h2>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-xs text-muted">Company Types</label>
                <div className="flex flex-wrap gap-2">
                  {COMPANY_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm({ ...form, company_types: toggleArrayItem(form.company_types, t) })}
                      className={`rounded-card border px-3 py-1.5 text-xs capitalize ${
                        form.company_types.includes(t) ? "border-citrus bg-citrus/10 text-citrus" : "border-border text-muted"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-2 block text-xs text-muted">Industries</label>
                <div className="flex flex-wrap gap-2">
                  {INDUSTRIES.map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setForm({ ...form, industries: toggleArrayItem(form.industries, i) })}
                      className={`rounded-card border px-3 py-1.5 text-xs capitalize ${
                        form.industries.includes(i) ? "border-citrus bg-citrus/10 text-citrus" : "border-border text-muted"
                      }`}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-muted">Target Companies</label>
                <div className="flex gap-2">
                  <input
                    className="input-field"
                    value={companyInput}
                    onChange={(e) => setCompanyInput(e.target.value)}
                    placeholder="Stripe, OpenAI..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && companyInput.trim()) {
                        e.preventDefault();
                        setForm({ ...form, target_companies: [...form.target_companies, companyInput.trim()] });
                        setCompanyInput("");
                      }
                    }}
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {form.target_companies.map((c) => (
                    <span key={c} className="skill-tag">{c}</span>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-muted">
                <input
                  type="checkbox"
                  checked={form.academic_required}
                  onChange={(e) => setForm({ ...form, academic_required: e.target.checked })}
                  className="accent-citrus"
                />
                Academic background required
              </label>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-citrus">Source Preferences</h2>
            <div className="space-y-3">
              {[
                { key: "source_github" as const, label: "GitHub", desc: "Languages, stars, contribution activity" },
                { key: "source_linkedin" as const, label: "LinkedIn", desc: "Title, company, location via Proxycurl" },
                { key: "source_academic" as const, label: "Academic", desc: "Google Scholar, ArXiv for research roles" },
              ].map((src) => (
                <label key={src.key} className="card flex cursor-pointer items-center gap-4 p-4">
                  <input
                    type="checkbox"
                    checked={form[src.key]}
                    onChange={(e) => setForm({ ...form, [src.key]: e.target.checked })}
                    className="accent-citrus"
                  />
                  <div>
                    <div className="text-sm font-medium text-text">{src.label}</div>
                    <div className="text-xs text-muted">{src.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </section>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            <Search size={16} /> {loading ? "Starting sourcing..." : "Start Sourcing"}
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
