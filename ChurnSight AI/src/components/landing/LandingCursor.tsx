"use client";

import { useEffect, useRef } from "react";

export type LandingCursorVariant =
  | "churnsight"
  | "classroomos"
  | "flowdiag"
  | "ghostwriter"
  | "lexicraft"
  | "localpulse"
  | "pitchos"
  | "reviewiq"
  | "supplymind"
  | "talentmap";

type LandingCursorProps = {
  variant: LandingCursorVariant;
};

export function LandingCursor({ variant }: LandingCursorProps) {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      const el = e.target as HTMLElement | null;
      hoverRef.current = Boolean(
        el?.closest("a, button, [role='button'], input, textarea, select, label")
      );
    };

    const tick = () => {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (dot) {
        dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
        dot.classList.toggle("is-hover", hoverRef.current);
      }
      if (ring) {
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        ring.classList.toggle("is-hover", hoverRef.current);
      }
      raf = requestAnimationFrame(tick);
    };

    document.body.classList.add("landing-cursor-active");
    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove("landing-cursor-active");
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="landing-cursor-root pointer-events-none fixed inset-0 z-[100]" aria-hidden>
      <div ref={ringRef} className={`landing-cursor-ring landing-cursor-ring--${variant}`} />
      <div ref={dotRef} className={`landing-cursor-dot landing-cursor-dot--${variant}`} />
    </div>
  );
}
