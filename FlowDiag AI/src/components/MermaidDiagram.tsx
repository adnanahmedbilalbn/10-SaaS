"use client";

import { useEffect, useRef, useId } from "react";
import { initMermaidTheme } from "@/lib/mermaid-theme";

interface MermaidDiagramProps {
  code: string;
  className?: string;
}

export function MermaidDiagram({ code, className = "" }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const id = useId().replace(/:/g, "");

  useEffect(() => {
    let cancelled = false;

    async function render() {
      const mermaid = (await import("mermaid")).default;
      initMermaidTheme(mermaid);

      if (cancelled || !containerRef.current) return;

      try {
        const { svg } = await mermaid.render(`mermaid-${id}`, code);
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch {
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = `<pre class="font-mono text-xs text-muted p-4">${code}</pre>`;
        }
      }
    }

    render();
    return () => { cancelled = true; };
  }, [code, id]);

  return (
    <div
      ref={containerRef}
      className={`mermaid-container overflow-auto rounded-card border border-border bg-navy p-4 ${className}`}
    />
  );
}
