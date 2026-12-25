"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll } from "@react-three/drei";
import { LandingHeader } from "@/components/LandingHeader";
import { LexiCraftScrollScene } from "./LexiCraftScrollScene";
import { LandingCursor } from "./LandingCursor";
import { DOCUMENT_TEMPLATES } from "@/lib/documents";
import {
  ArrowRight,
  Check,
  Scale,
  FileText,
  Shield,
  Zap,
  Search,
  PenTool,
  Gavel,
  BookOpen,
} from "lucide-react";

const PAGES = 5;
const landingDocs = DOCUMENT_TEMPLATES.slice(0, 8);

const features = [
  { icon: Zap, title: "4-Minute First Drafts", desc: "Plain-English questions → jurisdiction-specific documents." },
  { icon: Gavel, title: "Case Law Integration", desc: "Cross-reference 5.5M US legal opinions." },
  { icon: PenTool, title: "Inline Editor", desc: "Outline, document view, and AI assist." },
  { icon: Shield, title: "DocuSign Built In", desc: "One-click e-signatures." },
  { icon: Search, title: "Clause Library", desc: "200+ pre-drafted clauses." },
  { icon: BookOpen, title: "40+ Templates", desc: "Attorney-reviewed document types." },
];

function Experience() {
  return (
    <ScrollControls pages={PAGES} damping={0.28} distance={1}>
      <LexiCraftScrollScene />
      <Scroll html style={{ width: "100%" }}>
        <div className="w-screen snap-y snap-mandatory">
          {/* ACT 1 — Authority (Scales morph) */}
          <section className="flex h-screen snap-start flex-col items-center justify-center px-6 text-center">
            <div className="authority-frame max-w-2xl px-8 py-12">
              <span className="section-label">Legal Document Automation</span>
              <h1 className="mt-6 font-serif text-5xl font-bold leading-tight text-parchment md:text-7xl">
                Authority in every clause.
              </h1>
              <p className="mt-6 text-muted">
                Scroll — watch the scene morph through each stage of legal document creation.
              </p>
              <p className="mt-2 text-xs text-muted">40+ templates · DocuSign included</p>
              <p className="mt-4 max-w-prose text-sm text-muted">
                For solo attorneys, in-house counsel, and small firms who need airtight documents without billable-hour drafting.
              </p>
              <Link href="/signup" className="btn-primary mt-8 inline-flex gap-2 px-10 py-3.5">
                Start free trial <ArrowRight size={16} />
              </Link>
              <Link href="/login?demo=1" className="btn-secondary mt-4 inline-flex px-8 py-3 text-sm">Try demo</Link>
            </div>
          </section>

          {/* ACT 2 — Draft (Documents morph) */}
          <section className="flex h-screen snap-start items-center justify-center px-6">
            <div className="max-w-xl text-center md:text-left">
              <p className="font-serif text-sm uppercase tracking-[0.3em] text-gold">I · Select & Interview</p>
              <h2 className="mt-4 font-serif text-4xl font-bold text-parchment">Draft in minutes.</h2>
              <p className="mt-4 text-muted">
                Choose from 40+ templates. Answer plain-English questions that adapt to your jurisdiction.
              </p>
              <div className="gold-divider mx-auto mt-8 max-w-xs md:mx-0" />
              <div className="mt-8 grid grid-cols-2 gap-px border border-border bg-border">
                {[
                  { label: "Document types", value: "40+" },
                  { label: "Avg. draft time", value: "4 min" },
                ].map((s) => (
                  <div key={s.label} className="bg-iron px-4 py-4 text-center">
                    <div className="font-serif text-2xl font-bold text-gold">{s.value}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ACT 3 — Review (Gavel morph) */}
          <section className="flex h-screen snap-start flex-col items-center justify-center px-6">
            <p className="font-serif text-sm uppercase tracking-[0.3em] text-gold">II · Review & Edit</p>
              <h2 className="mt-4 text-center font-serif text-4xl font-bold text-parchment">Precision review.</h2>
              <p className="mt-2 text-center text-xs text-muted">Plain-English redlines · jurisdiction-aware</p>
              <p className="mx-auto mt-4 max-w-prose text-center text-sm text-muted">
                AI flags risky clauses, suggests alternatives from case law, and tracks every revision — so nothing slips through on a Friday afternoon close.
              </p>
            <div className="mt-10 grid max-w-3xl grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
              {landingDocs.slice(0, 4).map((doc) => (
                <div key={doc.id} className="bg-iron p-4">
                  <FileText className="text-gold/70" size={18} />
                  <p className="mt-2 font-serif text-sm text-parchment">{doc.name}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ACT 4 — Vault (Capabilities) */}
          <section id="features" className="flex h-screen snap-start items-center px-6 md:px-20">
            <div>
              <p className="font-serif text-sm uppercase tracking-[0.3em] text-gold">III · Sign & Store</p>
              <h2 className="mt-4 font-serif text-4xl font-bold text-parchment">Secure vault.</h2>
              <p className="mt-3 max-w-prose text-sm text-muted">
                18,000+ documents signed through LexiCraft last quarter. Every file encrypted at rest with audit trails for compliance reviews.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {features.slice(0, 4).map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="card p-5">
                    <Icon className="text-gold" size={18} />
                    <h3 className="mt-3 font-serif text-parchment">{title}</h3>
                    <p className="mt-1 text-xs text-muted">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ACT 5 — Seal + Pricing */}
          <section id="pricing" className="flex min-h-screen snap-start flex-col justify-center px-6 py-20">
            <div className="mx-auto w-full max-w-4xl text-center">
              <Scale className="mx-auto text-gold" size={36} />
              <h2 className="mt-4 font-serif text-4xl font-bold text-parchment">Transparent rates</h2>
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {[
                  { name: "Solo", price: "$29", features: ["10 docs/mo", "40+ templates", "DocuSign"] },
                  { name: "Professional", price: "$79", popular: true, features: ["Unlimited", "Case law", "Clause library"] },
                  { name: "Firm", price: "$299", features: ["5 seats", "Team vault", "Zapier"] },
                ].map((plan) => (
                  <div key={plan.name} className={`card p-6 ${plan.popular ? "border-gold/50 shadow-glow-lg" : ""}`}>
                    <h3 className="font-serif text-xl text-parchment">{plan.name}</h3>
                    <p className="font-serif text-3xl font-bold text-gold">{plan.price}<span className="text-sm text-muted">/mo</span></p>
                    <ul className="mt-4 space-y-2 text-left">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm text-muted">
                          <Check size={12} className="text-gold" /> {f}
                        </li>
                      ))}
                    </ul>
                    <Link href="/signup" className="btn-primary mt-6 block w-full text-sm">Start free trial</Link>
                  </div>
                ))}
              </div>
              <footer className="mt-16 border-t border-border pt-8 text-xs text-muted">
                LexiCraft AI does not provide legal advice. © 2026
              </footer>
            </div>
          </section>
        </div>
      </Scroll>
    </ScrollControls>
  );
}

export function LexiCraftExperience() {
  return (
    <div className="landing-page relative h-screen w-full overflow-hidden bg-iron">
      <div className="swiss-grid pointer-events-none fixed inset-0 z-[2] opacity-50" />
      <div className="fixed left-0 right-0 top-0 z-50">
        <LandingHeader />
      </div>
      <LandingCursor variant="lexicraft" />
      <Canvas
        camera={{ position: [0, 0.5, 5.5], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
        style={{ position: "fixed", inset: 0, zIndex: 1 }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={["#1C1C1C"]} />
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </Canvas>
    </div>
  );
}
