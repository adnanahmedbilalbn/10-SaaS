"use client";

import { useState } from "react";
import type { Supplier } from "@/types";
import { Plus, Upload, X } from "lucide-react";

export function AddSupplierModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (supplier: Partial<Supplier>) => void;
}) {
  const [form, setForm] = useState({
    name: "", country: "", city: "", category: "",
    spend_percent: 10, lead_time_weeks: 4,
    has_alternative: false, criticality: 3 as 1|2|3|4|5,
  });

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onAdd(form);
    setForm({ name: "", country: "", city: "", category: "", spend_percent: 10, lead_time_weeks: 4, has_alternative: false, criticality: 3 });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/80 backdrop-blur-sm">
      <div className="card w-full max-w-lg p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-text">Add Supplier</h2>
          <button onClick={onClose} className="text-muted hover:text-text"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input className="input-field" placeholder="Company name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <input className="input-field" placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} required />
            <input className="input-field" placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
          </div>
          <input className="input-field" placeholder="What they supply" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[10px] text-muted">Spend %</label>
              <input type="number" className="input-field" min={1} max={100} value={form.spend_percent} onChange={(e) => setForm({ ...form, spend_percent: +e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-[10px] text-muted">Lead time (weeks)</label>
              <input type="number" className="input-field" min={1} value={form.lead_time_weeks} onChange={(e) => setForm({ ...form, lead_time_weeks: +e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[10px] text-muted">Criticality (1-5)</label>
              <select className="input-field" value={form.criticality} onChange={(e) => setForm({ ...form, criticality: +e.target.value as 1|2|3|4|5 })}>
                {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[10px] text-muted">Alternative available?</label>
              <select className="input-field" value={form.has_alternative ? "yes" : "no"} onChange={(e) => setForm({ ...form, has_alternative: e.target.value === "yes" })}>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn-primary w-full"><Plus size={16} /> Add Supplier</button>
        </form>
      </div>
    </div>
  );
}

export function SupplierTable({
  suppliers,
  onAdd,
  onImport,
}: {
  suppliers: Supplier[];
  onAdd: (s: Partial<Supplier>) => void;
  onImport: (file: File) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);

  const riskBadge = (level: string) => {
    const cls = level === "high" ? "bg-risk-high/20 text-risk-high" : level === "medium" ? "bg-risk-medium/20 text-risk-medium" : "bg-neon/10 text-neon";
    return <span className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${cls}`}>{level}</span>;
  };

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-text">Suppliers</h1>
          <p className="text-sm text-muted">{suppliers.length} suppliers monitored</p>
        </div>
        <div className="flex gap-2">
          <label className="btn-secondary cursor-pointer text-sm">
            <Upload size={14} /> Import CSV
            <input type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0])} />
          </label>
          <button onClick={() => setModalOpen(true)} className="btn-primary text-sm"><Plus size={14} /> Add Supplier</button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-navy text-[10px] uppercase tracking-wider text-muted">
              <th className="px-4 py-3">Supplier Name</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Criticality</th>
              <th className="px-4 py-3">Alternative</th>
              <th className="px-4 py-3">Risk</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((s) => (
              <tr key={s.id} className="data-table-row">
                <td className="px-4 py-3">
                  <a href={`/supplier/${s.id}`} className="font-medium text-neon hover:underline">{s.name}</a>
                </td>
                <td className="px-4 py-3 text-muted">{s.country}</td>
                <td className="px-4 py-3 text-muted">{s.category}</td>
                <td className="px-4 py-3">{s.criticality}/5</td>
                <td className="px-4 py-3">{s.has_alternative ? "Yes" : <span className="text-risk-medium">No</span>}</td>
                <td className="px-4 py-3">{riskBadge(s.risk_level)}</td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-1.5 text-neon">
                    <span className="pulse-dot h-1.5 w-1.5" /> {s.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AddSupplierModal open={modalOpen} onClose={() => setModalOpen(false)} onAdd={onAdd} />
    </>
  );
}
