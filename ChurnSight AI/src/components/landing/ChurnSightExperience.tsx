"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll } from "@react-three/drei";
import { LandingHeader } from "@/components/LandingHeader";
import { ChurnSightScrollScene } from "./ChurnSightScrollScene";
import { LandingCursor } from "./LandingCursor";
import {
  ArrowRight,
  Check,
  Radio,
  TrendingDown,
  AlertTriangle,
  Zap,
  Brain,
  Mail,
  Activity,
} from "lucide-react";

const PAGES = 5;

const pricing = [
  { name: "Growth", price: "$199", period: "/mo", features: ["Daily predictions", "AI diagnosis", "Stripe sync", "Email alerts"] },
  { name: "Scale", price: "$599", period: "/mo", popular: true, features: ["Real-time scoring", "Slack sync", "MRR forecast", "Priority support"] },
  { name: "Enterprise", price: "Custom", period: "", features: ["SSO", "Dedicated CSM", "Custom ML", "SLA"] },
];

function Experience() {
  return (
    <ScrollControls pages={PAGES} damping={0.2} distance={1} horizontal={false}>
      <ChurnSightScrollScene />
      <Scroll html style={{ width: "100%" }}>
        <div className="w-screen">
          {/* ACT 1 — HUD Command Entry */}
          <section className="relative flex h-screen w-full flex-col justify-end pb-16 pl-6 pr-6 md:pl-16 md:pb-24">
            <div className="max-w-2xl">
              <div className="hud-badge mb-6">
                <Radio size={10} className="animate-pulse text-accent" />
                REVENUE WAR ROOM · LIVE
              </div>
              <h1 className="font-display text-6xl font-bold leading-[0.95] text-ink md:text-8xl">
                Know who&apos;s
                <br />
                <span className="text-accent">leaving.</span>
              </h1>
              <p className="mt-6 max-w-md font-mono text-sm text-muted">
                47 behavioral signals · 30–60 day warning · AI diagnosis per account
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/signup" className="btn-primary px-8 py-4 text-base">
                  Enter war room <ArrowRight size={18} />
                </Link>
                <Link href="/login?demo=1" className="btn-secondary px-6 py-4 text-sm">Demo dashboard</Link>
              </div>
              <p className="mt-4 font-mono text-[11px] text-muted">14-day trial · Stripe & Segment sync</p>
              <p className="mt-6 max-w-prose text-sm text-muted">
                Built for B2B SaaS founders, RevOps leads, and customer success teams who can&apos;t afford to learn about churn from a cancellation email.
              </p>
              <div className="mt-4 grid max-w-md grid-cols-2 gap-3 font-mono text-[11px] text-muted">
                <p><span className="text-accent">340+</span> teams on Growth</p>
                <p><span className="text-accent">$2.1M</span> MRR saved avg/yr</p>
                <p><span className="text-accent">31%</span> fewer surprise churns</p>
                <p><span className="text-accent">4.2×</span> ROI in 90 days</p>
              </div>
            </div>
            <p className="absolute bottom-8 right-8 font-mono text-[10px] uppercase tracking-[0.4em] text-accent/50">
              Scroll ↓ to dive in
            </p>
          </section>

          {/* ACT 2 — Tunnel / Velocity */}
          <section className="relative flex h-screen w-full items-center justify-end px-6 md:px-16">
            <div className="max-w-lg rounded-card border border-accent/40 bg-surface/80 p-8 backdrop-blur-md">
              <div className="flex items-center gap-2 font-mono text-xs text-safe">
                <Activity size={14} className="animate-pulse" />
                TUNNEL VELOCITY: 847 signals/sec
              </div>
              <h2 className="mt-4 font-display text-4xl font-bold text-ink">
                Speed through the noise.
              </h2>
              <p className="mt-4 text-sm text-muted">
                ChurnSight processes Stripe, Segment, and Intercom data in real-time — surfacing risk before your CRM catches it.
              </p>
              <p className="mt-2 text-xs text-muted">Avg. time to first alert: 4 minutes after connect.</p>
              <div className="mt-6 space-y-2 font-mono text-xs text-accent">
                <p>&gt; NovaTech risk +12% this week</p>
                <p>&gt; Login frequency dropped 67%</p>
                <p>&gt; Support tickets unresolved: 4</p>
              </div>
            </div>
          </section>

          {/* ACT 3 — Account Cards floating in 3D space */}
          <section className="relative flex h-screen w-full items-start justify-start px-6 pt-32 md:px-16">
            <div>
              <div className="hud-badge mb-4">AT-RISK ACCOUNTS</div>
              <h2 className="font-display text-5xl font-bold text-ink">
                Every account.
                <br />
                <span className="text-accent">Diagnosed.</span>
              </h2>
              <p className="mt-4 max-w-sm text-muted">
                Not just a score — specific behavioral evidence and one-click save emails for each account.
              </p>
              <p className="mt-3 max-w-prose text-sm text-muted">
                Each diagnosis cites the exact signals that moved the needle — login drops, support escalations, billing friction — so your CSM knows what to say, not just who to call.
              </p>
              <ul className="mt-4 max-w-sm space-y-1.5 text-sm text-muted">
                <li className="flex items-start gap-2"><Check size={12} className="mt-0.5 shrink-0 text-safe" /> Auto-drafted save emails in your brand voice</li>
                <li className="flex items-start gap-2"><Check size={12} className="mt-0.5 shrink-0 text-safe" /> Slack alerts when risk crosses your threshold</li>
                <li className="flex items-start gap-2"><Check size={12} className="mt-0.5 shrink-0 text-safe" /> Cohort views for expansion vs. contraction</li>
              </ul>
              <div className="mt-8 grid gap-3">
                {[
                  { co: "NovaTech", risk: "89%", status: "CRITICAL" },
                  { co: "BrightPath", risk: "74%", status: "HIGH" },
                  { co: "CloudSync", risk: "18%", status: "SAFE" },
                ].map((r) => (
                  <div key={r.co} className="flex items-center gap-4 rounded-card border border-border bg-surface/70 px-4 py-3 backdrop-blur-sm">
                    <AlertTriangle size={16} className="text-accent" />
                    <span className="font-medium text-ink">{r.co}</span>
                    <span className="ml-auto font-mono text-accent">{r.risk}</span>
                    <span className="font-mono text-[10px] text-muted">{r.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ACT 4 — Signal constellation */}
          <section className="relative flex h-screen w-full flex-col items-center justify-center px-6 text-center">
            <div className="hud-badge mb-4">47 SIGNALS TRACKED</div>
            <h2 className="font-display text-5xl font-bold text-ink md:text-6xl">
              The AI diagnosis edge
            </h2>
            <p className="mt-3 text-sm text-muted">Connect once. Briefing every morning.</p>
            <p className="mx-auto mt-4 max-w-prose text-sm text-muted">
              From product usage to payment failures, ChurnSight weights 47 signals into a single risk score — then explains the top three drivers in plain English for every account on your watchlist.
            </p>
            <ul className="mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-2 text-left text-sm text-muted md:grid-cols-3">
              <li>· Usage decay patterns</li>
              <li>· Seat utilization drops</li>
              <li>· NPS & CSAT trends</li>
              <li>· Failed payment retries</li>
              <li>· Feature adoption gaps</li>
              <li>· Competitor mentions</li>
            </ul>
            <div className="mt-12 grid max-w-3xl grid-cols-2 gap-4 md:grid-cols-3">
              {[
                { icon: Zap, label: "Connect data" },
                { icon: Brain, label: "AI models" },
                { icon: Mail, label: "Daily briefing" },
                { icon: TrendingDown, label: "MRR forecast" },
                { icon: AlertTriangle, label: "30-day warning" },
                { icon: Activity, label: "War room" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="rounded-card border border-border/50 bg-surface/60 p-4 backdrop-blur-sm">
                  <Icon size={20} className="mx-auto text-accent" />
                  <p className="mt-2 text-xs text-muted">{label}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ACT 5 — Pricing terminal */}
          <section className="relative flex min-h-screen w-full flex-col justify-center px-6 py-20 md:px-16">
            <div className="mx-auto w-full max-w-5xl">
              <h2 className="text-center font-display text-4xl font-bold text-ink">Protect your revenue</h2>
              <p className="mt-2 text-center text-sm text-muted">No credit card required.</p>
              <div className="mt-12 grid gap-6 md:grid-cols-3">
                {pricing.map((plan) => (
                  <div
                    key={plan.name}
                    className={`rounded-card border p-6 backdrop-blur-md ${plan.popular ? "border-accent bg-surface/90 shadow-glow-lg" : "border-border bg-surface/70"}`}
                  >
                    {plan.popular && <span className="font-mono text-[10px] text-accent">RECOMMENDED</span>}
                    <h3 className="mt-2 font-display text-xl font-bold text-ink">{plan.name}</h3>
                    <p className="font-mono text-3xl font-bold text-accent">
                      {plan.price}
                      <span className="text-base text-muted">{plan.period}</span>
                    </p>
                    <ul className="mt-4 space-y-2">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm text-muted">
                          <Check size={12} className="text-safe" /> {f}
                        </li>
                      ))}
                    </ul>
                    <Link href="/signup" className={`mt-6 block w-full text-center ${plan.popular ? "btn-primary" : "btn-secondary"}`}>
                      Get started
                    </Link>
                  </div>
                ))}
              </div>
              <footer className="mt-16 flex items-center justify-between border-t border-border pt-8">
                <span className="font-mono text-xs text-muted">© 2026 ChurnSight AI</span>
                <div className="flex gap-4 text-xs text-muted">
                  <Link href="/login">Sign in</Link>
                  <Link href="/signup">Sign up</Link>
                </div>
              </footer>
            </div>
          </section>
        </div>
      </Scroll>
    </ScrollControls>
  );
}

export function ChurnSightExperience() {
  return (
    <div className="landing-page relative h-screen w-full overflow-hidden bg-ember">
      <div className="hud-grid pointer-events-none fixed inset-0 z-[2] opacity-30" />
      <div className="fixed left-0 right-0 top-0 z-50">
        <LandingHeader />
      </div>
      <LandingCursor variant="churnsight" />
      <Canvas
        camera={{ position: [0, 0, 7], fov: 55 }}
        gl={{ antialias: true, alpha: true }}
        style={{ position: "fixed", inset: 0, zIndex: 1 }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={["#1A0A00"]} />
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </Canvas>
    </div>
  );
}
