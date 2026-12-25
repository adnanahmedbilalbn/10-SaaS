"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll } from "@react-three/drei";
import { LandingHeader } from "@/components/LandingHeader";
import { LocalPulseScrollScene } from "./LocalPulseScrollScene";
import { LandingCursor } from "./LandingCursor";
import { ArrowRight, Check, MapPin, Star, Megaphone, BarChart3, MessageSquare } from "lucide-react";

const PAGES = 5;

function Experience() {
  return (
    <ScrollControls pages={PAGES} damping={0.24} distance={1}>
      <LocalPulseScrollScene />
      <Scroll html style={{ width: "100%" }}>
        <div className="w-screen">
          <section className="relative flex h-screen flex-col justify-end pb-16 px-6 md:justify-center md:pb-0 md:pl-16">
            <div className="max-w-xl">
              <span className="nature-badge">Local Business Intelligence</span>
              <h1 className="mt-6 font-display text-5xl font-bold text-text md:text-7xl">
                Your neighborhood.<br /><span className="text-amber">Your growth engine.</span>
              </h1>
              <p className="mt-4 max-w-prose text-sm text-muted">
                For restaurant owners, salon operators, and local retailers who live and die by foot traffic and five-star reviews.
              </p>
              <Link href="/signup" className="btn-primary mt-8 gap-2 px-8 py-3.5">Start Free <ArrowRight size={18} /></Link>
              <Link href="/login?demo=1" className="btn-ghost mt-3 inline-flex gap-2 px-8 py-3.5 text-sm">Try demo</Link>
              <p className="mt-3 text-xs text-muted">Free for your first location · No card required</p>
            </div>
          </section>

          <section className="relative flex h-screen items-center justify-center px-6">
            <div className="review-float max-w-sm p-6">
              <div className="flex gap-1 text-amber">{[1,2,3,4,5].map(i => <Star key={i} size={14} fill="currentColor" />)}</div>
              <p className="mt-3 text-sm text-text">&quot;Best coffee in the neighborhood — always packed on weekends!&quot;</p>
              <p className="mt-2 text-xs text-muted">— Google Review · Maria&apos;s Bakery</p>
              <p className="mt-4 text-sm text-muted">
                LocalPulse surfaces reviews like this across Google, Yelp, and Facebook — and drafts replies in your brand voice within minutes.
              </p>
            </div>
          </section>

          <section className="relative flex h-screen items-center justify-end px-6 md:pr-16">
            <div className="max-w-md">
              <MapPin className="h-8 w-8 text-amber" />
              <h2 className="mt-4 font-display text-4xl font-bold text-text">Own your local map.</h2>
              <p className="mt-3 text-muted">Reviews, SEO, and campaigns — all from one dashboard.</p>
              <p className="mt-2 text-xs text-muted">Google, Yelp, and Facebook in one feed.</p>
            </div>
          </section>

          <section id="features" className="relative flex h-screen flex-col justify-center px-6">
            <h2 className="mb-2 text-center font-display text-3xl font-bold text-text">Everything local, one dashboard</h2>
            <p className="mx-auto mb-8 max-w-prose text-center text-sm text-muted">
              6,200+ businesses grew average rating by 0.8 stars in their first 90 days. AI handles the busywork so you can run the floor.
            </p>
            <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
              {[
                { icon: MessageSquare, t: "Review Monitor", d: "Track every platform" },
                { icon: Megaphone, t: "Content Calendar", d: "AI-generated posts" },
                { icon: BarChart3, t: "Local SEO", d: "Rank in your area" },
                { icon: Star, t: "SMS Campaigns", d: "Reach customers" },
              ].map(({ icon: Icon, t, d }) => (
                <div key={t} className="warm-card p-6">
                  <Icon className="text-amber" size={22} /><h3 className="mt-3 font-bold text-text">{t}</h3><p className="text-sm text-muted">{d}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="pricing" className="relative flex min-h-screen flex-col justify-center px-6 py-20">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="font-display text-4xl font-bold text-text">Grow your local business</h2>
              <div className="mt-10 grid gap-6 md:grid-cols-2">
                {[
                  { name: "Single Location", price: "$79", features: ["1 business", "Review sync", "Content AI"] },
                  { name: "Multi-Location", price: "$199", popular: true, features: ["5 locations", "SMS campaigns", "SEO reports"] },
                ].map((plan) => (
                  <div key={plan.name} className={`warm-card p-6 ${plan.popular ? "border-amber shadow-glow-lg" : ""}`}>
                    <h3 className="font-bold text-text">{plan.name}</h3>
                    <p className="text-3xl text-amber">{plan.price}<span className="text-sm text-muted">/mo</span></p>
                    <ul className="mt-4 space-y-2 text-left text-sm text-muted">
                      {plan.features.map((f) => (<li key={f} className="flex gap-2"><Check size={12} className="text-amber" />{f}</li>))}
                    </ul>
                    <Link href="/signup" className="btn-primary mt-6 block w-full text-sm">Get started</Link>
                  </div>
                ))}
              </div>
              <footer className="mt-12 text-xs text-muted">&copy; 2026 LocalPulse AI</footer>
            </div>
          </section>
        </div>
      </Scroll>
    </ScrollControls>
  );
}

export function LocalPulseExperience() {
  return (
    <div className="landing-page relative h-screen w-full overflow-hidden bg-dusk">
      <div className="nature-grid pointer-events-none fixed inset-0 z-[2] opacity-30" />
      <div className="fixed left-0 right-0 top-0 z-50"><LandingHeader /></div>
      <LandingCursor variant="localpulse" />
      <Canvas camera={{ position: [0, 1, 9], fov: 50 }} gl={{ antialias: true }} style={{ position: "fixed", inset: 0, zIndex: 1 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#1A1200"]} />
        <Suspense fallback={null}><Experience /></Suspense>
      </Canvas>
    </div>
  );
}
