"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll } from "@react-three/drei";
import { LandingHeader } from "@/components/LandingHeader";
import { PitchOSScrollScene } from "./PitchOSScrollScene";
import { LandingCursor } from "./LandingCursor";
import { ArrowRight, Check, Target, Mail, Presentation, Users, Sparkles } from "lucide-react";

const PAGES = 5;

function Experience() {
  return (
    <ScrollControls pages={PAGES} damping={0.22} distance={1}>
      <PitchOSScrollScene />
      <Scroll html style={{ width: "100%" }}>
        <div className="w-screen">
          <section className="relative flex h-screen flex-col items-center justify-center px-6 text-center">
            <div className="aurora-badge mb-6">Fundraising Operating System</div>
            <h1 className="font-display text-6xl font-bold leading-[1.05] text-text md:text-8xl">
              Fundraise like you&apos;ve<br /><span className="hero-gradient-text">done it before.</span>
            </h1>
            <p className="mt-6 text-muted">500+ founders raised $240M using PitchOS</p>
            <p className="mt-3 max-w-prose text-sm text-muted">
              For first-time founders and repeat operators raising Seed through Series B — without a $15K/month fundraising consultant.
            </p>
            <Link href="/signup" className="btn-primary mt-10 gap-2 px-10 py-4 text-base">Start Fundraising <ArrowRight size={18} /></Link>
            <Link href="/login?demo=1" className="btn-secondary mt-4 inline-flex px-8 py-3 text-sm">View sample deck</Link>
          </section>

          <section className="relative flex h-screen items-end pb-20 pl-6 md:items-center md:pl-20">
            <div className="layer-card max-w-lg p-8">
              <Presentation className="h-8 w-8 text-signal" />
              <h2 className="mt-4 font-display text-4xl font-bold text-text">Your deck, reimagined.</h2>
              <p className="mt-3 text-muted">AI builds investor-ready narrative across 7 sections.</p>
              <p className="mt-2 text-xs text-muted">Export to PDF, Google Slides, or Notion.</p>
            </div>
          </section>

          <section className="relative flex h-screen items-center justify-end px-6 md:pr-20">
            <div className="layer-card max-w-md p-8 text-right">
              <Users className="ml-auto h-8 w-8 text-signal" />
              <h2 className="mt-4 font-display text-4xl font-bold text-text">50 matched investors.</h2>
              <p className="mt-3 text-muted">Thesis-aligned matching with Crunchbase + public data.</p>
            </div>
          </section>

          <section className="relative flex h-screen items-center px-6 md:pl-20">
            <div>
              <Mail className="h-8 w-8 text-signal" />
              <h2 className="mt-4 font-display text-4xl font-bold text-text">Outreach that converts.</h2>
              <p className="mt-3 max-w-md text-muted">Cold emails referencing each investor&apos;s portfolio and thesis.</p>
              <p className="mt-4 max-w-prose text-sm text-muted">
                PitchOS drafts personalized intros citing recent deals, fund focus, and mutual connections — founders report 3.2× higher reply rates vs. generic blasts.
              </p>
              <ul className="mt-4 grid max-w-md grid-cols-2 gap-2 text-sm text-muted">
                <li>· A/B tested subject lines</li>
                <li>· Follow-up sequences</li>
                <li>· CRM pipeline sync</li>
                <li>· Warm intro requests</li>
              </ul>
            </div>
          </section>

          <section className="relative flex min-h-screen flex-col justify-center px-6 py-20">
            <div className="mx-auto max-w-4xl text-center">
              <Sparkles className="mx-auto h-8 w-8 text-signal" />
              <h2 className="mt-4 font-display text-4xl font-bold text-text">Close your round</h2>
              <p className="mx-auto mt-3 max-w-prose text-sm text-muted">
                Track every meeting, term sheet, and diligence ask in one war room. Average time-to-term-sheet drops from 14 weeks to 7.
              </p>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {[
                  { name: "Seed", price: "$99", features: ["50 investors", "Deck builder", "Outreach"] },
                  { name: "Series A", price: "$249", popular: true, features: ["Unlimited", "CRM", "Warm intros"] },
                  { name: "Growth", price: "$499", features: ["Team", "Analytics", "Priority"] },
                ].map((plan) => (
                  <div key={plan.name} className={`layer-card p-6 ${plan.popular ? "border-signal shadow-glow-lg" : ""}`}>
                    <h3 className="font-display font-bold text-text">{plan.name}</h3>
                    <p className="text-3xl text-signal">{plan.price}<span className="text-sm text-muted">/mo</span></p>
                    <ul className="mt-4 space-y-2 text-left text-sm text-muted">
                      {plan.features.map((f) => (<li key={f} className="flex gap-2"><Check size={12} className="text-signal" />{f}</li>))}
                    </ul>
                    <Link href="/signup" className="btn-primary mt-6 block w-full text-sm">Get started</Link>
                  </div>
                ))}
              </div>
              <footer className="mt-12 text-xs text-muted">&copy; 2026 PitchOS AI · 14-day trial</footer>
            </div>
          </section>
        </div>
      </Scroll>
    </ScrollControls>
  );
}

export function PitchOSExperience() {
  return (
    <div className="landing-page relative h-screen w-full overflow-hidden bg-obsidian">
      <div className="aurora-grid pointer-events-none fixed inset-0 z-[2] opacity-30" />
      <div className="fixed left-0 right-0 top-0 z-50"><LandingHeader /></div>
      <LandingCursor variant="pitchos" />
      <Canvas camera={{ position: [0, 0, 8], fov: 55 }} gl={{ antialias: true }} style={{ position: "fixed", inset: 0, zIndex: 1 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#080808"]} />
        <Suspense fallback={null}><Experience /></Suspense>
      </Canvas>
    </div>
  );
}
