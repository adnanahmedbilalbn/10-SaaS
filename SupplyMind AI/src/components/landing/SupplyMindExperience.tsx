"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll } from "@react-three/drei";
import { LandingHeader } from "@/components/LandingHeader";
import { SupplyMindScrollScene } from "./SupplyMindScrollScene";
import { LandingCursor } from "./LandingCursor";
import { ArrowRight, Check, Shield, Globe, Zap, Radio, AlertTriangle } from "lucide-react";

const PAGES = 5;

const terminalLines = [
  "> SUPPLYMIND v2.4.1 — RISK MONITOR ONLINE",
  "> Scanning 847 supplier nodes across 34 regions...",
  "> ALERT [CRITICAL] Port congestion — Shanghai",
  "> ALERT [HIGH] Geopolitical risk — Eastern Europe",
  "> Morning briefing generated — 3 action items",
];

function Experience() {
  const [lineIndex, setLineIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setLineIndex((i) => (i + 1) % terminalLines.length), 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <ScrollControls pages={PAGES} damping={0.18} distance={1}>
      <SupplyMindScrollScene />
      <Scroll html style={{ width: "100%" }}>
        <div className="w-screen font-mono">
          <section className="relative flex h-screen flex-col justify-end pb-20 px-6 md:justify-center md:pb-0 md:pl-16">
            <div className="cmd-badge mb-4"><Radio size={10} className="animate-pulse text-neon" /> CMD://SUPPLYMIND</div>
            <h1 className="text-5xl font-bold text-ink md:text-7xl">
              Supply chain risk.<br /><span className="text-neon">Command center.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm text-muted">847 nodes monitored · Real-time alerts · Morning briefings</p>
            <p className="mt-3 max-w-prose text-sm text-muted">
              For supply chain directors, procurement leads, and ops teams managing global supplier networks across volatile regions.
            </p>
            <Link href="/signup" className="btn-primary mt-8 gap-2 px-8 py-3.5">Initialize Monitor <ArrowRight size={16} /></Link>
            <Link href="/login?demo=1" className="btn-secondary mt-4 inline-flex px-6 py-3 text-sm">Access terminal</Link>
          </section>

          <section className="relative flex h-screen items-center justify-end px-6 md:pr-16">
            <div className="terminal-panel max-w-md p-6">
              <p className="text-xs text-neon">[GLOBAL SCAN]</p>
              <h2 className="mt-3 text-2xl font-bold text-ink">Every supplier. Every route.</h2>
              <p className="mt-2 text-xs text-muted">34 regions · 12 risk categories</p>
              <Globe className="mt-4 h-8 w-8 text-neon" />
              <p className="mt-4 max-w-prose text-sm text-muted">
                Map tier-1 through tier-3 suppliers with geospatial risk overlays — port congestion, weather events, and geopolitical shifts scored in real time.
              </p>
            </div>
          </section>

          <section className="relative flex h-screen items-center px-6 md:pl-16">
            <div className="terminal-panel max-w-lg p-6">
              <AlertTriangle className="h-6 w-6 text-neon" />
              <h2 className="mt-4 text-2xl font-bold text-ink">Alerts before disruption hits.</h2>
              <div className="mt-4 space-y-1 text-xs text-neon">
                {terminalLines.slice(0, lineIndex + 1).map((l) => (<p key={l}>{l}</p>))}
              </div>
            </div>
          </section>

          <section id="features" className="relative flex h-screen flex-col justify-center px-6">
            <h2 className="mb-2 text-center text-2xl font-bold text-ink">Risk intelligence, automated</h2>
            <p className="mx-auto mb-8 max-w-prose text-center text-sm text-muted">
              Fortune 500 ops teams and mid-market manufacturers use SupplyMind to catch disruptions 11 days earlier on average — with daily briefings, not dashboards you forget to check.
            </p>
            <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-3">
              {[
                { icon: Globe, t: "Supplier Map", d: "847 nodes tracked" },
                { icon: Zap, t: "Risk Scoring", d: "Real-time ML" },
                { icon: Shield, t: "Briefings", d: "Daily action items" },
              ].map(({ icon: Icon, t, d }) => (
                <div key={t} className="hud-panel p-5">
                  <Icon size={20} className="text-neon" /><h3 className="mt-3 text-sm font-bold text-ink">{t}</h3><p className="text-xs text-muted">{d}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="relative flex min-h-screen flex-col justify-center px-6 py-20">
            <div className="mx-auto max-w-4xl text-center">
              <h2 className="text-3xl font-bold text-ink">Risk intelligence for ops teams</h2>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {[
                  { name: "Ops", price: "$199", features: ["50 suppliers", "Daily alerts", "Email briefings"] },
                  { name: "Enterprise", price: "$599", popular: true, features: ["Unlimited", "API access", "Custom models"] },
                  { name: "Global", price: "Custom", features: ["SSO", "Dedicated CSM", "SLA"] },
                ].map((plan) => (
                  <div key={plan.name} className={`hud-panel p-6 ${plan.popular ? "border-neon shadow-glow-lg" : ""}`}>
                    <h3 className="font-bold text-ink">{plan.name}</h3>
                    <p className="text-2xl text-neon">{plan.price}</p>
                    <ul className="mt-4 space-y-2 text-left text-xs text-muted">
                      {plan.features.map((f) => (<li key={f} className="flex gap-2"><Check size={10} className="text-neon" />{f}</li>))}
                    </ul>
                    <Link href="/signup" className="btn-primary mt-6 block w-full text-xs">Deploy</Link>
                  </div>
                ))}
              </div>
              <footer className="mt-12 text-xs text-muted">&copy; 2026 SupplyMind AI</footer>
            </div>
          </section>
        </div>
      </Scroll>
    </ScrollControls>
  );
}

export function SupplyMindExperience() {
  return (
    <div className="landing-page relative h-screen w-full overflow-hidden bg-navy">
      <div className="hud-grid pointer-events-none fixed inset-0 z-[2] opacity-25" />
      <div className="scanline pointer-events-none fixed inset-0 z-[2]" />
      <div className="fixed left-0 right-0 top-0 z-50"><LandingHeader /></div>
      <LandingCursor variant="supplymind" />
      <Canvas camera={{ position: [0, 0, 7], fov: 55 }} gl={{ antialias: true }} style={{ position: "fixed", inset: 0, zIndex: 1 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#0B1426"]} />
        <Suspense fallback={null}><Experience /></Suspense>
      </Canvas>
    </div>
  );
}
