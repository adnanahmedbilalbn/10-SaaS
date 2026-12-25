"use client";

import { useEffect, useRef } from "react";

interface DesmosGraphProps {
  expression?: string;
  title?: string;
}

declare global {
  interface Window {
    Desmos?: {
      GraphingCalculator: (
        el: HTMLElement,
        opts?: Record<string, unknown>
      ) => { setExpression: (e: { id: string; latex: string }) => void; destroy: () => void };
    };
  }
}

export function DesmosGraph({ expression = "y=\\frac{1}{x}", title }: DesmosGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const calculatorRef = useRef<{ destroy: () => void } | null>(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://www.desmos.com/api/v1.9/calculator.js?apiKey=dcb31709b452b1cf9dc26972add0fda6";
    script.async = true;
    script.onload = () => {
      if (containerRef.current && window.Desmos) {
        const calc = window.Desmos.GraphingCalculator(containerRef.current, {
          expressions: false,
          settingsMenu: false,
          zoomButtons: false,
          expressionsTopbar: false,
          border: false,
          keypad: false,
        });
        calc.setExpression({ id: "graph1", latex: expression });
        calculatorRef.current = calc;
      }
    };
    document.head.appendChild(script);

    return () => {
      calculatorRef.current?.destroy();
      script.remove();
    };
  }, [expression]);

  return (
    <div className="card overflow-hidden">
      {title && (
        <div className="border-b border-border px-4 py-2 text-sm font-medium text-muted">{title}</div>
      )}
      <div ref={containerRef} className="h-[280px] w-full bg-surface-raised" />
    </div>
  );
}
