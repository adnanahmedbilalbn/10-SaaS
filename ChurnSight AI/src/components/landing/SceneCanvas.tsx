"use client";

import dynamic from "next/dynamic";
import { useScrollProgress } from "./useScrollProgress";

const Hero3DScene = dynamic(() => import("./Hero3DScene"), {
  ssr: false,
  loading: () => null,
});

export function ScrollLanding3D({
  children,
  overlayClassName = "bg-gradient-to-b from-ember/70 via-ember/20 to-ember/90",
}: {
  children: React.ReactNode;
  overlayClassName?: string;
}) {
  const scrollProgress = useScrollProgress();

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-0">
        <Hero3DScene scrollProgress={scrollProgress} fullViewport />
        <div className={`absolute inset-0 transition-opacity duration-300 ${overlayClassName}`} />
      </div>
      <div className="relative z-10">{children}</div>
    </>
  );
}

/** @deprecated Use ScrollLanding3D for full-page scroll 3D */
export function SceneCanvas({ className }: { className?: string }) {
  const scrollProgress = useScrollProgress();
  return (
    <div className={`relative ${className ?? ""}`}>
      <Hero3DScene scrollProgress={scrollProgress} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ember via-transparent to-transparent" />
    </div>
  );
}
