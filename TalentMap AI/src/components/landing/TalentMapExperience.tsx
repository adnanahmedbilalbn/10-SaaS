"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll } from "@react-three/drei";
import { LandingHeader } from "@/components/LandingHeader";
import { TalentMapScrollScene } from "./TalentMapScrollScene";
import { LandingCursor } from "./LandingCursor";
import { ArrowRight, Search, Users, Mail, BarChart3, Github, GraduationCap, Target, Zap, Check, Sparkles } from "lucide-react";

const PAGES = 5;

function Experience() {
  return (
    <ScrollControls pages={PAGES} damping={0.26} distance={1}>
      <TalentMapScrollScene />
      <Scroll html style={{ width: "100%" }}>
        <div className="w-screen">
          <section className="flex h-screen snap-start flex-col items-center justify-center px-6 text-center">
            <div className="spotlight-ring mb-8 h-32 w-32 rounded-full border border-citrus/30" />
            <div className="section-label"><Sparkles size={12} className="text-citrus" /> Executive Search Intelligence</div>
            <h1 className="heading-display mt-6 text-5xl font-bold text-text md:text-7xl">
              Stop searching.<span className="spotlight-text block text-citrus">Start finding.</span>
            </h1>
            <p className="mt-4 text-sm text-muted">For recruiters, founders, and executive search firms.</p>
            <p className="mt-3 max-w-prose text-sm text-muted">
              1,100+ hires placed through TalentMap last year — sourcing passive candidates before they update their LinkedIn status.
            </p>
            <Link href="/signup" className="btn-primary mt-10 gap-2 px-8 py-3.5">Start Sourcing <ArrowRight size={18} /></Link>
            <Link href="/login?demo=1" className="btn-secondary mt-4 inline-flex px-6 py-3 text-sm">Browse demo pipeline</Link>
          </section>

          <section className="flex h-screen snap-start items-center justify-end px-6 md:pr-24">
            <div className="max-w-md">
              <Search className="mb-4 h-8 w-8 text-citrus" />
              <h2 className="heading-display text-4xl font-bold text-text">Spotlight the right talent.</h2>
              <p className="mt-4 text-muted">AI ranks candidates by role fit before they hit the job market.</p>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {[{ l: "Mapped", v: "48K+" }, { l: "Accuracy", v: "94%" }].map((s) => (
                  <div key={s.l} className="constellation-card p-4 text-center">
                    <div className="text-2xl font-bold text-citrus">{s.v}</div>
                    <div className="text-xs text-muted">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="flex h-screen snap-start items-center px-6 md:pl-24">
            <div>
              <Github className="mb-4 h-7 w-7 text-citrus" />
              <h2 className="heading-display text-4xl font-bold text-text">Public signals, private edge.</h2>
              <p className="mt-4 max-w-prose text-sm text-muted">
                TalentMap ingests open-source activity — commits, papers, talks, filings — and ranks candidates by role fit before they hit the job market.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {["GitHub", "LinkedIn", "Twitter", "SEC Filings", "Papers"].map((s) => (
                  <span key={s} className="rounded-full border border-border bg-surface px-4 py-2 text-sm text-muted">{s}</span>
                ))}
              </div>
            </div>
          </section>

          <section id="features" className="flex h-screen snap-start flex-col justify-center px-6">
            <h2 className="mb-2 text-center heading-display text-3xl font-bold text-text">Source → Match → Outreach → Hire</h2>
            <p className="mx-auto mb-8 max-w-prose text-center text-sm text-muted">
              Cut time-to-shortlist by 60%. Personalized outreach templates reference each candidate&apos;s actual work — not copy-paste InMails.
            </p>
            <div className="mx-auto flex max-w-3xl flex-wrap justify-center gap-6">
              {[{ icon: Target, t: "Source" }, { icon: Users, t: "Match" }, { icon: Mail, t: "Outreach" }, { icon: BarChart3, t: "Track" }].map(({ icon: Icon, t }) => (
                <div key={t} className="constellation-card flex h-28 w-28 flex-col items-center justify-center">
                  <Icon size={22} className="text-citrus" /><span className="mt-2 text-sm font-bold text-text">{t}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="flex min-h-screen snap-start flex-col justify-center px-6 py-20">
            <div className="mx-auto max-w-4xl text-center">
              <h2 className="heading-display text-4xl font-bold text-text">Executive search, reimagined</h2>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {[
                  { name: "Starter", price: "$99", features: ["500 searches", "GitHub signals", "Email outreach"] },
                  { name: "Pro", price: "$299", popular: true, features: ["Unlimited", "LinkedIn + GitHub", "CRM sync"] },
                  { name: "Enterprise", price: "Custom", features: ["Team seats", "API", "Dedicated CSM"] },
                ].map((plan) => (
                  <div key={plan.name} className={`constellation-card p-6 ${plan.popular ? "border-citrus shadow-glow-lg" : ""}`}>
                    <h3 className="font-bold text-text">{plan.name}</h3>
                    <p className="text-3xl text-citrus">{plan.price}</p>
                    <ul className="mt-4 space-y-2 text-left text-sm text-muted">
                      {plan.features.map((f) => (<li key={f} className="flex gap-2"><Check size={12} className="text-citrus" />{f}</li>))}
                    </ul>
                    <Link href="/signup" className="btn-primary mt-6 block w-full text-sm">Get started</Link>
                  </div>
                ))}
              </div>
              <footer className="mt-12 text-xs text-muted">&copy; 2026 TalentMap AI</footer>
            </div>
          </section>
        </div>
      </Scroll>
    </ScrollControls>
  );
}

export function TalentMapExperience() {
  return (
    <div className="landing-page relative h-screen w-full overflow-hidden bg-slate">
      <div className="spatial-grid pointer-events-none fixed inset-0 z-[2] opacity-20" />
      <div className="fixed left-0 right-0 top-0 z-50"><LandingHeader /></div>
      <LandingCursor variant="talentmap" />
      <Canvas camera={{ position: [0, 0.3, 7], fov: 50 }} gl={{ antialias: true }} style={{ position: "fixed", inset: 0, zIndex: 1 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#141414"]} />
        <Suspense fallback={null}><Experience /></Suspense>
      </Canvas>
    </div>
  );
}
