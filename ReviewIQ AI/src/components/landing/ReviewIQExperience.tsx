"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll } from "@react-three/drei";
import { LandingHeader } from "@/components/LandingHeader";
import { ReviewIQScrollScene } from "./ReviewIQScrollScene";
import { LandingCursor } from "./LandingCursor";
import {
  ArrowRight,
  Brain,
  TrendingUp,
  MessageSquare,
  Tags,
  Reply,
  Ticket,
  BarChart3,
  Star,
  Activity,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";

const PAGES = 5;

const metrics = [
  { label: "Reviews", value: "2.4M", delta: "+12%" },
  { label: "Sentiment", value: "78%", delta: "+5pts" },
  { label: "Topics", value: "1,847", delta: "live" },
  { label: "Response", value: "94%", delta: "+18%" },
];

function Experience() {
  return (
    <ScrollControls pages={PAGES} damping={0.2} distance={1}>
      <ReviewIQScrollScene />
      <Scroll html style={{ width: "100%" }}>
        <div className="w-screen">
          {/* ACT 1 — Analytics command center (vertical metric rail) */}
          <section className="relative flex h-screen">
            <div className="hidden w-20 flex-col justify-center gap-6 border-r border-border/50 bg-surface/40 py-8 pl-4 md:flex">
              {metrics.map((m) => (
                <div key={m.label} className="analytics-metric rotate-180 [writing-mode:vertical-lr]">
                  <span className="text-[9px] uppercase tracking-widest text-muted">{m.label}</span>
                  <span className="font-display text-lg font-bold text-coral">{m.value}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-1 flex-col justify-center px-6 md:px-16">
              <div className="section-label">
                <Activity size={12} className="text-positive" />
                Sentiment Intelligence · Live
              </div>
              <h1 className="mt-6 max-w-2xl font-display text-5xl font-bold leading-[1.05] text-text md:text-7xl">
                Your users are writing
                <span className="chromatic-text block text-coral">your next sprint.</span>
              </h1>
              <p className="mt-6 max-w-md text-muted">
                Scroll through the sentiment stream — reviews become clusters, clusters become roadmaps.
              </p>
              <p className="mt-3 max-w-prose text-sm text-muted">
                Product teams at mobile apps and B2B SaaS use ReviewIQ to turn App Store noise into prioritized sprint items — with sentiment trends, not anecdotal Slack threads.
              </p>
              <Link href="/signup" className="btn-primary mt-8 inline-flex w-fit gap-2 px-8 py-3.5">
                Start Free Trial <ArrowRight size={18} />
              </Link>
              <Link href="/login?demo=1" className="btn-secondary mt-4 inline-flex px-6 py-3 text-sm">Live demo</Link>
              <p className="mt-4 text-xs text-muted">App Store · Google Play · G2 · Capterra</p>
            </div>
          </section>

          {/* ACT 2 — Live sentiment bars */}
          <section className="relative flex h-screen items-center justify-end px-6 md:pr-20">
            <div className="w-full max-w-md rounded-card border border-border bg-surface/80 p-8 backdrop-blur-md">
              <h2 className="font-display text-3xl font-bold text-text">Live sentiment mix</h2>
              <p className="mt-1 text-xs text-muted">Updated every 15 minutes from connected sources.</p>
              <p className="mt-3 max-w-prose text-sm text-muted">
                Drill into negative spikes by version, locale, or device — so you know if a 1-star wave is a bug or a billing change, not guess from aggregate stars.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  { label: "Positive", pct: 62, color: "bg-positive", icon: ThumbsUp },
                  { label: "Neutral", pct: 23, color: "bg-muted", icon: MessageSquare },
                  { label: "Negative", pct: 15, color: "bg-coral", icon: ThumbsDown },
                ].map(({ label, pct, color, icon: Icon }) => (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="flex items-center gap-2 text-text"><Icon size={14} /> {label}</span>
                      <span className="text-coral">{pct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-raised">
                      <div className={`${color} h-full rounded-full transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ACT 3 — Topic clusters */}
          <section className="relative flex h-screen items-center px-6 md:px-20">
            <div>
              <p className="text-xs uppercase tracking-widest text-positive">Semantic clustering</p>
              <h2 className="mt-2 font-display text-4xl font-bold text-text">
                Topics emerge
                <br />
                <span className="chromatic-text text-coral">from the noise.</span>
              </h2>
              <p className="mt-4 max-w-prose text-sm text-muted">
                Semantic clustering groups thousands of reviews into actionable themes — so product teams prioritize what users actually complain about, not the loudest ticket.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {["Slow checkout", "Love dark mode", "Crash on launch", "Great support", "Missing export"].map((topic) => (
                  <span
                    key={topic}
                    className={`rounded-full border px-4 py-2 text-sm ${
                      topic.includes("Love") || topic.includes("Great")
                        ? "border-positive/40 bg-positive/10 text-positive"
                        : "border-coral/40 bg-coral/10 text-coral"
                    }`}
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* ACT 4 — Pipeline steps horizontal strip */}
          <section id="features" className="relative flex h-screen flex-col justify-center px-6">
            <h2 className="mb-2 text-center font-display text-3xl font-bold text-text">Review → Roadmap pipeline</h2>
            <p className="mx-auto mb-8 max-w-prose text-center text-sm text-muted">
              For PMs, growth teams, and support leads at mobile apps and B2B SaaS — 890 product teams ship features backed by review data, not gut feel.
            </p>
            <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-4">
              {[
                { icon: Tags, title: "Connect" },
                { icon: Brain, title: "Cluster" },
                { icon: TrendingUp, title: "Trend" },
                { icon: Reply, title: "Respond" },
                { icon: Ticket, title: "Ticket" },
              ].map(({ icon: Icon, title }, i) => (
                <div key={title} className="flex items-center gap-3">
                  <div className="card flex h-24 w-24 flex-col items-center justify-center p-4">
                    <Icon size={22} className="text-coral" />
                    <span className="mt-2 text-xs font-bold text-text">{title}</span>
                  </div>
                  {i < 4 && <ArrowRight size={16} className="hidden text-muted sm:block" />}
                </div>
              ))}
            </div>
          </section>

          {/* ACT 5 — Pricing */}
          <section id="pricing" className="relative flex min-h-screen flex-col justify-center px-6 py-20">
            <div className="mx-auto w-full max-w-5xl">
              <h2 className="text-center font-display text-4xl font-bold text-text">Turn reviews into roadmaps</h2>
              <div className="mt-12 grid gap-6 md:grid-cols-3">
                {[
                  { name: "Solo", price: "$49", features: ["2K reviews/mo", "App Store + Play", "AI clustering"], popular: false },
                  { name: "Team", price: "$149", features: ["10K reviews/mo", "All sources", "Jira tickets"], popular: true },
                  { name: "Scale", price: "$399", features: ["Unlimited", "Multi-app", "API access"], popular: false },
                ].map((plan) => (
                  <div key={plan.name} className={`card p-6 ${plan.popular ? "border-coral shadow-glow-lg" : ""}`}>
                    {plan.popular && <span className="text-xs text-coral">Most Popular</span>}
                    <h3 className="font-display text-xl font-bold text-text">{plan.name}</h3>
                    <p className="metric-value text-3xl text-coral">{plan.price}<span className="text-sm text-muted">/mo</span></p>
                    <ul className="mt-4 space-y-2">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm text-muted">
                          <Star size={12} className="text-coral" /> {f}
                        </li>
                      ))}
                    </ul>
                    <Link href="/signup" className={`mt-6 block w-full text-center ${plan.popular ? "btn-primary" : "btn-secondary"}`}>
                      Start Free Trial
                    </Link>
                  </div>
                ))}
              </div>
              <footer className="mt-16 flex items-center justify-between border-t border-border pt-8">
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-coral" />
                  <span className="font-display text-sm font-bold text-text">ReviewIQ AI</span>
                </div>
                <p className="text-xs text-muted">&copy; 2026 ReviewIQ AI</p>
              </footer>
            </div>
          </section>
        </div>
      </Scroll>
    </ScrollControls>
  );
}

export function ReviewIQExperience() {
  return (
    <div className="landing-page relative h-screen w-full overflow-hidden bg-abyss">
      <div className="data-grid pointer-events-none fixed inset-0 z-[2] opacity-25" />
      <div className="pointer-events-none fixed inset-0 z-[2] bg-[radial-gradient(ellipse_at_80%_20%,rgba(255,107,107,0.1),transparent_50%)]" />
      <div className="fixed left-0 right-0 top-0 z-50">
        <LandingHeader />
      </div>
      <LandingCursor variant="reviewiq" />
      <Canvas
        camera={{ position: [3, 0.5, 9], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        style={{ position: "fixed", inset: 0, zIndex: 1 }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={["#050F1A"]} />
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </Canvas>
    </div>
  );
}
