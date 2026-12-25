"use client";

import { useState } from "react";
import { Upload, X } from "lucide-react";
import Link from "next/link";

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
}

export function UploadModal({ open, onClose }: UploadModalProps) {
  const [dragging, setDragging] = useState(false);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/80 backdrop-blur-sm">
      <div className="card mx-4 w-full max-w-lg p-6 shadow-glow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">New Project</h2>
          <button onClick={onClose} className="text-muted hover:text-ink">
            <X size={20} />
          </button>
        </div>
        <div
          className={`flex flex-col items-center justify-center rounded-card border-2 border-dashed p-10 transition-all ${
            dragging ? "border-accent bg-accent/5" : "border-border"
          }`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); }}
        >
          <Upload size={32} className="mb-3 text-accent" />
          <p className="text-sm font-medium text-ink">Drop audio or video file here</p>
          <p className="mt-1 font-mono text-xs text-muted">mp3, mp4, m4a, wav, mov — up to 2GB</p>
        </div>
        <div className="mt-4 flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <Link href="/upload" className="btn-primary flex-1 text-center" onClick={onClose}>
            Go to Upload
          </Link>
        </div>
      </div>
    </div>
  );
}
