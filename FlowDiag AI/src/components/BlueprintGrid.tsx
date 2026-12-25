"use client";

import { useEffect, useRef } from "react";

export function BlueprintGrid() {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!gridRef.current) return;
      const scrollY = window.scrollY;
      gridRef.current.style.transform = `translateY(${scrollY * 0.3}px)`;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        ref={gridRef}
        className="blueprint-grid absolute inset-0 opacity-40"
        style={{ height: "200%" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-navy via-transparent to-navy" />
    </div>
  );
}

export function RotatingRings() {
  return (
    <div className="pointer-events-none absolute right-0 top-1/4 hidden h-[500px] w-[500px] -translate-y-1/2 lg:block">
      <div className="absolute inset-0 animate-rotate rounded-full border border-border opacity-30" />
      <div
        className="absolute inset-8 animate-rotate-reverse rounded-full border border-accent opacity-20"
        style={{ borderStyle: "dashed" }}
      />
      <div className="absolute inset-16 animate-rotate rounded-full border border-border opacity-25" />
      <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent animate-pulse" />
    </div>
  );
}

export function FloatingNodes() {
  const nodes = [
    { label: "REQ-001", x: "10%", y: "20%", delay: "0s" },
    { label: "US-003", x: "85%", y: "15%", delay: "1s" },
    { label: "API", x: "75%", y: "70%", delay: "2s" },
    { label: "P0", x: "15%", y: "75%", delay: "0.5s" },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {nodes.map((node) => (
        <div
          key={node.label}
          className="absolute animate-float rounded-card border border-border bg-surface px-3 py-1.5 font-mono text-xs text-accent opacity-60"
          style={{ left: node.x, top: node.y, animationDelay: node.delay }}
        >
          {node.label}
        </div>
      ))}
    </div>
  );
}
