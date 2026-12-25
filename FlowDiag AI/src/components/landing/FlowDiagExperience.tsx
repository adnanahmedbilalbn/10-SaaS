"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll } from "@react-three/drei";
import { LandingHeader } from "@/components/LandingHeader";
import { FlowDiagScrollScene } from "./FlowDiagScrollScene";
import { LandingCursor } from "./LandingCursor";
import { TranscriptDemo } from "@/components/TranscriptDemo";
import { ArrowRight, Check, GitBranch, Mic, FileText, Share2, Terminal, Zap } from "lucide-react";

const PAGES = 5;

function Experience() {
  return (
    <ScrollControls pages={PAGES} damping={0.18} distance={1}>
      <FlowDiagScrollScene />
      <Scroll html style={{ width: "100%" }}>
        <div className="w-screen">
          {/* ACT 1 — Diagonal terminal entry */}
          <section className="relative flex h-screen items-end pb-20 pl-6 pr-6 md:items-center md:pl-20">
            <div className="max-w-xl">
              <div className="hud-badge mb-6 font-mono">
                <Terminal size={12} />
                SYS::BLUEPRINT_ENGINE v2.4
              </div>
              <h1 className="font-mono text-5xl font-bold leading-[1.1] text-ink md:text-6xl">
                Meeting audio in.
                <br />
                <span className="text-accent">Engineering spec</span> out.
              </h1>
              <p className="mt-6 font-mono text-sm text-muted">
                &gt; Scroll horizontally through the pipeline — recording → PRD → Mermaid → Jira
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/signup" className="btn-primary gap-2 px-8 py-3.5">
                  Initialize <ArrowRight size={18} />
                </Link>
                <Link href="/login" className="btn-hud px-8 py-3.5">Access Terminal</Link>
              </div>
              <p className="mt-4 font-mono text-[11px] text-muted">Avg. spec in under 10 minutes</p>
              <p className="mt-4 max-w-prose text-sm text-muted">
                For PMs, engineering leads, and founders who leave discovery calls with notes — but not a shippable spec.
              </p>
            </div>
            <p className="absolute bottom-8 right-8 font-mono text-[10px] uppercase tracking-[0.5em] text-accent/40">
              Scroll → flythrough
            </p>
          </section>

          {/* ACT 2 — Ingest station */}
          <section className="relative flex h-screen items-center justify-end px-6 md:px-20">
            <div className="max-w-md rounded-card border border-accent/30 bg-surface/80 p-6 font-mono backdrop-blur-md">
              <p className="text-xs text-accent">[STATION 01 · INGEST]</p>
              <h2 className="mt-3 text-2xl font-bold text-ink">Drop the recording.</h2>
              <p className="mt-3 text-sm text-muted">
                Upload Zoom, Teams, or Loom audio. FlowDiag transcribes and segments speakers automatically.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-accent">
                <Mic size={14} /> 47 min avg processing · MP3, M4A, WAV
              </div>
              <p className="mt-4 max-w-prose text-sm text-muted">
                Speaker diarization separates who said what. FlowDiag flags decisions, open questions, and action items before you write a single line of spec.
              </p>
              <ul className="mt-4 space-y-1 text-xs text-muted">
                <li>· Zoom, Teams, Loom, and local uploads</li>
                <li>· Multi-language transcription with timestamps</li>
                <li>· Auto-tags requirements vs. brainstorming</li>
              </ul>
            </div>
          </section>

          {/* ACT 3 — Parse + diagram */}
          <section className="relative flex h-screen items-center px-6 md:px-20">
            <div className="w-full max-w-2xl">
              <p className="font-mono text-xs text-accent">[STATION 02 · PARSE + DIAGRAM]</p>
              <h2 className="mt-2 font-mono text-4xl font-bold text-ink">Wireframe your meeting.</h2>
              <p className="mt-2 text-xs text-muted">Ship-ready specs in one scroll session.</p>
              <p className="mt-4 max-w-prose text-sm text-muted">
                Mermaid diagrams update as the conversation evolves. PRDs include user stories, edge cases, and acceptance criteria your eng team can estimate against.
              </p>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {[
                  { icon: GitBranch, title: "Mermaid flowcharts", desc: "Auto-generated from conversation flow" },
                  { icon: FileText, title: "Full PRD", desc: "Requirements, edge cases, acceptance criteria" },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="hud-panel p-5">
                    <Icon size={20} className="text-accent" />
                    <h3 className="mt-3 font-mono text-sm font-bold text-ink">{title}</h3>
                    <p className="mt-1 text-xs text-muted">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ACT 4 — Transcript demo */}
          <section id="how-it-works" className="relative flex h-screen items-center justify-center px-6">
            <div className="w-full max-w-3xl">
              <p className="mb-4 text-center font-mono text-xs text-accent">[STATION 03 · LIVE OUTPUT]</p>
              <p className="mb-6 text-center text-sm text-muted">
                Edit inline, regenerate sections, or export the full package — 1,200+ teams ship specs 3× faster with FlowDiag.
              </p>
              <TranscriptDemo />
            </div>
          </section>

          {/* ACT 5 — Export + pricing */}
          <section className="relative flex min-h-screen flex-col justify-center px-6 py-20 md:px-20">
            <div className="mx-auto w-full max-w-4xl">
              <p className="font-mono text-xs text-accent">[STATION 04 · EXPORT]</p>
              <h2 className="mt-2 font-mono text-4xl font-bold text-ink">Ship to your stack.</h2>
              <div className="mt-8 flex flex-wrap gap-4">
                {["Jira", "Notion", "Linear", "Confluence", "GitHub"].map((tool) => (
                  <span key={tool} className="hud-badge font-mono">{tool}</span>
                ))}
              </div>
              <div className="mt-12 grid gap-6 md:grid-cols-3">
                {[
                  { name: "Starter", price: "$49", features: ["5 meetings/mo", "PRD export", "Mermaid diagrams"] },
                  { name: "Team", price: "$149", popular: true, features: ["Unlimited meetings", "Jira + Notion", "Team workspace"] },
                  { name: "Enterprise", price: "Custom", features: ["SSO", "Custom templates", "API access"] },
                ].map((plan) => (
                  <div key={plan.name} className={`hud-panel p-6 ${plan.popular ? "border-accent shadow-glow-lg" : ""}`}>
                    <h3 className="font-mono font-bold text-ink">{plan.name}</h3>
                    <p className="font-mono text-3xl text-accent">{plan.price}<span className="text-sm text-muted">/mo</span></p>
                    <ul className="mt-4 space-y-2">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 font-mono text-xs text-muted">
                          <Check size={12} className="text-accent" /> {f}
                        </li>
                      ))}
                    </ul>
                    <Link href="/signup" className="btn-primary mt-6 block w-full text-center text-sm">Initialize</Link>
                  </div>
                ))}
              </div>
              <footer className="mt-16 border-t border-border pt-8 font-mono text-xs text-muted">
                © 2026 FlowDiag AI · <Link href="/login" className="text-accent">Sign in</Link>
              </footer>
            </div>
          </section>
        </div>
      </Scroll>
    </ScrollControls>
  );
}

export function FlowDiagExperience() {
  return (
    <div className="landing-page relative h-screen w-full overflow-hidden bg-navy">
      <div className="blueprint-grid-fade pointer-events-none fixed inset-0 z-[2]" />
      <div className="hero-diagonal-split pointer-events-none fixed inset-0 z-[2]" />
      <div className="fixed left-0 right-0 top-0 z-50">
        <LandingHeader />
      </div>
      <LandingCursor variant="flowdiag" />
      <Canvas
        camera={{ position: [2, 1.2, 7], fov: 55 }}
        gl={{ antialias: true, alpha: true }}
        style={{ position: "fixed", inset: 0, zIndex: 1 }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={["#0A1628"]} />
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </Canvas>
    </div>
  );
}
