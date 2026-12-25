"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { SupplierTable } from "@/components/suppliers/SupplierTable";
import type { Supplier } from "@/types";

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [message, setMessage] = useState("");

  function loadSuppliers() {
    fetch("/api/suppliers").then((r) => r.json()).then((d) => setSuppliers(d.suppliers || []));
  }

  useEffect(() => { loadSuppliers(); }, []);

  async function handleAdd(data: Partial<Supplier>) {
    const res = await fetch("/api/suppliers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (res.ok) {
      setMessage(`SupplyMind is now monitoring ${result.total} suppliers. First risk assessment in ~2 minutes.`);
      loadSuppliers();
    }
  }

  async function handleImport(file: File) {
    const text = await file.text();
    const res = await fetch("/api/suppliers/import", {
      method: "POST",
      headers: { "Content-Type": "text/csv" },
      body: text,
    });
    const result = await res.json();
    if (res.ok) {
      setMessage(`Imported ${result.imported} suppliers. Monitoring active.`);
      loadSuppliers();
    }
  }

  return (
    <AppLayout>
      <div className="p-8">
        {message && (
          <div className="mb-4 rounded-card border border-neon/30 bg-neon/5 px-4 py-3 text-sm text-neon">
            {message}
          </div>
        )}
        <SupplierTable suppliers={suppliers} onAdd={handleAdd} onImport={handleImport} />
      </div>
    </AppLayout>
  );
}
