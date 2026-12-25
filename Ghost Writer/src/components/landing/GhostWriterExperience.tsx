"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll } from "@react-three/drei";
import { LandingHeader } from "@/components/LandingHeader";
import { GhostWriterScrollScene } from "./GhostWriterScrollScene";
import { LandingCursor } from "./LandingCursor";
import { ArrowRight, Check, Mic2, PenLine, Send, Sparkles } from "lucide-react";

const PAGES = 5;

function Experience() {
  return (
    <ScrollControls pages={PAGES} damping={0.3} distance={1}>
      <GhostWriterScrollScene />
      <Scroll html style={{ width: "100%" }}>
        <div className="w-screen">
          <section className="relative flex h-screen items-end pb-24 pl-8 md:items-center md:pb-0 md:pl-20">
            <div className="max-w-xl">
              <p className="editorial-kicker">Act I — The Ink</p>
              <h1 className="editorial-headline mt-4 text-6xl leading-[1.05] text-ink md:text-8xl">
                Write like you.<br /><span className="italic text-accent">Publish</span> like a pro.
              </h1>
              <p className="mt-4 text-sm text-subtle">For founders, executives, and thought leaders.</p>
              <p className="mt-3 max-w-prose text-sm text-muted">
                2,400+ professionals publish weekly without ghostwriters on retainer. Your Voice DNA captures how you actually speak — not generic AI slop.
              </p>
              <Link href="/signup" className="btn-primary mt-8 inline-flex gap-2 px-8 py-4">Begin Your Voice Profile <ArrowRight size={18} /></Link>
              <Link href="/login" className="btn-glass mt-4 inline-flex px-6 py-3 text-sm">Sign in</Link>
            </div>
          </section>

          <section className="relative flex h-screen items-center justify-end px-8 md:pr-20">
            <div className="glass-frame max-w-md p-8">
              <Mic2 className="h-8 w-8 text-accent" />
              <p className="editorial-kicker mt-4">Act II — The Interview</p>
              <h2 className="editorial-headline mt-2 text-4xl text-ink">Your voice, captured.</h2>
              <p className="mt-4 text-muted">A 45-minute deep interview builds your Voice DNA — tone, vocabulary, rhythm.</p>
              <p className="mt-3 max-w-prose text-sm text-muted">
                We analyze how you explain ideas, your sentence length, humor patterns, and the phrases you reach for — then encode them into every draft.
              </p>
              <ul className="mt-4 space-y-1.5 text-sm text-muted">
                <li>· Guided interview or upload past writing samples</li>
                <li>· Tone sliders for formal ↔ conversational</li>
                <li>· Industry jargon preserved, not sanitized</li>
              </ul>
            </div>
          </section>

          <section className="relative flex h-screen items-center px-8 md:pl-20">
            <div>
              <PenLine className="h-8 w-8 text-accent" />
              <p className="editorial-kicker mt-4">Act III — The Draft</p>
              <h2 className="editorial-headline text-4xl text-ink md:text-5xl">Weekly content that sounds like you wrote it.</h2>
              <p className="mt-3 text-sm text-muted">LinkedIn posts, newsletters, and long-form — one voice.</p>
              <p className="mt-4 max-w-prose text-sm text-muted">
                Submit a topic or talking points. GhostWriter returns drafts that pass the &quot;did I write this?&quot; test — with inline edits and version history.
              </p>
              <ul className="mt-4 grid max-w-md grid-cols-2 gap-2 text-sm text-muted">
                <li>· LinkedIn carousels</li>
                <li>· Substack newsletters</li>
                <li>· Executive memos</li>
                <li>· Keynote outlines</li>
              </ul>
            </div>
          </section>

          <section className="relative flex h-screen flex-col items-center justify-center px-6 text-center">
            <Send className="h-8 w-8 text-accent" />
            <p className="editorial-kicker mt-4">Act IV — Publish</p>
            <h2 className="editorial-headline text-4xl text-ink">LinkedIn. Newsletter. Blog.</h2>
            <p className="mt-4 max-w-md text-muted">Schedule once. GhostWriter handles the rest.</p>
            <p className="mt-4 max-w-prose text-sm text-muted">
              Connect LinkedIn, Beehiiv, or your CMS. Queue a month of content in one sitting — each piece timed for peak engagement in your timezone.
            </p>
          </section>

          <section className="relative flex min-h-screen flex-col justify-center px-6 py-20">
            <div className="mx-auto max-w-3xl text-center">
              <Sparkles className="mx-auto h-8 w-8 text-accent" />
              <p className="editorial-kicker mt-4">Act V — Your Signature</p>
              <h2 className="editorial-headline text-4xl text-ink">From $49/mo</h2>
              <div className="mt-10 grid gap-6 md:grid-cols-2">
                {[
                  { name: "Creator", price: "$49", features: ["4 posts/mo", "Voice profile", "LinkedIn"] },
                  { name: "Executive", price: "$149", popular: true, features: ["Unlimited", "Newsletter", "Priority AI"] },
                ].map((plan) => (
                  <div key={plan.name} className={`glass-frame p-6 text-left ${plan.popular ? "ring-1 ring-accent/40" : ""}`}>
                    <h3 className="font-display text-xl text-ink">{plan.name}</h3>
                    <p className="text-3xl text-accent">{plan.price}<span className="text-sm text-muted">/mo</span></p>
                    <ul className="mt-4 space-y-2 text-sm text-muted">
                      {plan.features.map((f) => (<li key={f} className="flex gap-2"><Check size={14} className="text-accent" />{f}</li>))}
                    </ul>
                    <Link href="/signup" className="btn-primary mt-6 block w-full text-center text-sm">Start trial</Link>
                  </div>
                ))}
              </div>
              <footer className="mt-16 text-xs text-subtle">&copy; 2026 Ghost Writer · 14-day free trial</footer>
            </div>
          </section>
        </div>
      </Scroll>
    </ScrollControls>
  );
}

export function GhostWriterExperience() {
  return (
    <div className="landing-page relative h-screen w-full overflow-hidden bg-canvas">
      <div className="fixed left-0 right-0 top-0 z-50"><LandingHeader /></div>
      <LandingCursor variant="ghostwriter" />
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }} gl={{ antialias: true }} style={{ position: "fixed", inset: 0, zIndex: 1 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#111114"]} />
        <Suspense fallback={null}><Experience /></Suspense>
      </Canvas>
    </div>
  );
}
