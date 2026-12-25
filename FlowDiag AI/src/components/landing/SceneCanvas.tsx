"use client";

import dynamic from "next/dynamic";

const Hero3DScene = dynamic(() => import("./Hero3DScene"), {
  ssr: false,
  loading: () => null,
});

/** Inline 3D preview (legacy). Main landing uses FlowDiagExperience. */
export function SceneCanvas({ className }: { className?: string }) {
  return (
    <div className={`relative ${className ?? ""}`}>
      <Hero3DScene />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-navy/20 to-navy/80" />
    </div>
  );
}
