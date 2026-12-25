"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import type { LegalDocument } from "@/types";
import { format } from "date-fns";
import { Search, Copy, Download, ExternalLink } from "lucide-react";

export default function VaultPage() {
  const [documents, setDocuments] = useState<LegalDocument[]>([]);
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/documents")
      .then((r) => r.json())
      .then((d) => setDocuments(d.documents || []));
  }, []);

  const filtered = documents.filter((d) => {
    if (filterType && d.type_id !== filterType) return false;
    if (filterStatus && d.status !== filterStatus) return false;
    if (search && !d.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  async function handleDuplicate(id: string) {
    const res = await fetch(`/api/documents/${id}/duplicate`, { method: "POST" });
    const data = await res.json();
    if (data.document) setDocuments((prev) => [data.document, ...prev]);
  }

  return (
    <AppLayout>
      <div className="p-8">
        <h1 className="font-serif text-3xl font-semibold text-parchment">Document Vault</h1>
        <p className="mt-1 text-muted">All your legal documents in one secure place</p>

        <div className="mt-6 flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
            <input
              className="input-field pl-10"
              placeholder="Search documents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="input-field w-auto" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="signed">Signed</option>
            <option value="executed">Executed</option>
          </select>
        </div>

        <div className="card mt-6 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wider text-muted">
                <th className="px-4 py-3">Document</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Jurisdiction</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted">
                    No documents found. <Link href="/new" className="text-gold underline">Create one</Link>
                  </td>
                </tr>
              ) : (
                filtered.map((doc) => (
                  <tr key={doc.id} className="data-table-row">
                    <td className="px-4 py-3 font-medium text-parchment">{doc.name}</td>
                    <td className="px-4 py-3 text-muted">{doc.type}</td>
                    <td className="px-4 py-3 text-muted">{doc.jurisdiction}</td>
                    <td className="px-4 py-3 text-muted">{format(new Date(doc.created_at), "MMM d, yyyy")}</td>
                    <td className="px-4 py-3">
                      <span className={`capitalize status-${doc.status}`}>{doc.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link href={`/document/${doc.id}`} className="btn-ghost p-1" title="Open">
                          <ExternalLink size={14} />
                        </Link>
                        <button onClick={() => handleDuplicate(doc.id)} className="btn-ghost p-1" title="Duplicate">
                          <Copy size={14} />
                        </button>
                        <button className="btn-ghost p-1" title="Download PDF">
                          <Download size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
