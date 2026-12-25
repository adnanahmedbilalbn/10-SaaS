"use client";

import dynamic from "next/dynamic";

const Hero3DScene = dynamic(() => import("./Hero3DScene"), { ssr: false, loading: () => null });

export function SceneCanvas({ className }: { className?: string }) {
  return (
    <div className={`relative ${className ?? ""}`}>
      <Hero3DScene />
    </div>
  );
}
