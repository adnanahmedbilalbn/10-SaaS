"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Send, Loader2, CheckCircle } from "lucide-react";

export default function SignPage({ params }: { params: { id: string } }) {
  const [docName, setDocName] = useState("");
  const [signers, setSigners] = useState([{ email: "", name: "" }]);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [envelopeId, setEnvelopeId] = useState("");

  useEffect(() => {
    fetch(`/api/documents/${params.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.document) setDocName(d.document.name);
      });
  }, [params.id]);

  function addSigner() {
    setSigners([...signers, { email: "", name: "" }]);
  }

  async function handleSend() {
    setLoading(true);
    try {
      const res = await fetch("/api/send-for-signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ document_id: params.id, signers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSent(true);
      setEnvelopeId(data.envelope_id || "demo-envelope");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-iron px-6">
        <div className="card max-w-md p-8 text-center">
          <CheckCircle className="mx-auto text-gold" size={48} />
          <h1 className="mt-4 font-serif text-2xl text-parchment">Sent for Signature</h1>
          <p className="mt-2 text-sm text-muted">
            {docName} has been sent to {signers.filter((s) => s.email).length} signer(s) via DocuSign.
          </p>
          {envelopeId && (
            <p className="mt-2 font-mono text-xs text-muted">Envelope: {envelopeId}</p>
          )}
          <Link href={`/document/${params.id}`} className="btn-primary mt-6 inline-flex">
            Back to Document
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-iron px-6 py-12">
      <div className="mx-auto max-w-lg">
        <Link href={`/document/${params.id}`} className="btn-ghost mb-8 gap-2">
          <ArrowLeft size={16} /> Back to Editor
        </Link>

        <h1 className="font-serif text-3xl font-semibold text-parchment">Send for Signature</h1>
        <p className="mt-2 text-muted">{docName}</p>

        <div className="card mt-8 p-6">
          <h2 className="font-serif text-lg text-parchment">Add Signers</h2>
          <p className="mt-1 text-sm text-muted">DocuSign will email each signer a secure link</p>

          <div className="mt-6 space-y-4">
            {signers.map((signer, i) => (
              <div key={i} className="grid gap-3 sm:grid-cols-2">
                <input
                  className="input-field"
                  placeholder="Signer name"
                  value={signer.name}
                  onChange={(e) => {
                    const next = [...signers];
                    next[i].name = e.target.value;
                    setSigners(next);
                  }}
                />
                <input
                  type="email"
                  className="input-field"
                  placeholder="Signer email"
                  value={signer.email}
                  onChange={(e) => {
                    const next = [...signers];
                    next[i].email = e.target.value;
                    setSigners(next);
                  }}
                />
              </div>
            ))}
          </div>

          <button onClick={addSigner} className="btn-ghost mt-4 text-sm text-gold">
            + Add another signer
          </button>

          <button
            onClick={handleSend}
            disabled={loading || !signers.some((s) => s.email)}
            className="btn-primary mt-6 w-full gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
            Send via DocuSign
          </button>
        </div>

        <div className="disclaimer-banner mt-6 text-xs">
          In demo mode, signature requests are simulated locally. Configure DocuSign API keys in Settings for production.
        </div>
      </div>
    </div>
  );
}
