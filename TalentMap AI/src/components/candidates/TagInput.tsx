"use client";

import { useState, KeyboardEvent } from "react";
import { X } from "lucide-react";

const SUGGESTIONS = [
  "Python", "JavaScript", "TypeScript", "Go", "Rust", "React", "Node.js",
  "PyTorch", "TensorFlow", "MLOps", "Kubernetes", "PostgreSQL", "AWS",
  "Distributed Systems", "Machine Learning", "LLMs", "Oncology", "Immunotherapy",
];

export function TagInput({
  tags,
  onChange,
  placeholder = "Add skill and press Enter",
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}) {
  const [input, setInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filtered = SUGGESTIONS.filter(
    (s) => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s)
  );

  function addTag(tag: string) {
    const trimmed = tag.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed]);
    }
    setInput("");
    setShowSuggestions(false);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && input.trim()) {
      e.preventDefault();
      addTag(input);
    }
    if (e.key === "Backspace" && !input && tags.length) {
      onChange(tags.slice(0, -1));
    }
  }

  return (
    <div className="relative">
      <div className="flex min-h-[48px] flex-wrap items-center gap-2 rounded-card border border-border bg-surface px-3 py-2 focus-within:border-citrus focus-within:shadow-glow">
        {tags.map((tag) => (
          <span key={tag} className="flex items-center gap-1 rounded border border-border bg-surface-raised px-2 py-0.5 text-xs text-text">
            {tag}
            <button type="button" onClick={() => onChange(tags.filter((t) => t !== tag))}>
              <X size={12} className="text-muted hover:text-citrus" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={(e) => { setInput(e.target.value); setShowSuggestions(true); }}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          className="min-w-[120px] flex-1 bg-transparent text-sm text-text outline-none placeholder:text-muted"
          placeholder={tags.length ? "" : placeholder}
        />
      </div>
      {showSuggestions && input && filtered.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-10 mt-1 max-h-40 overflow-y-auto rounded-card border border-border bg-surface-raised shadow-card">
          {filtered.slice(0, 6).map((s) => (
            <button
              key={s}
              type="button"
              onMouseDown={() => addTag(s)}
              className="block w-full px-3 py-2 text-left text-sm text-muted hover:bg-slate hover:text-text"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
