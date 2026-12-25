"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll } from "@react-three/drei";
import { LandingHeader } from "@/components/LandingHeader";
import { ClassroomOSScrollScene } from "./ClassroomOSScrollScene";
import { LandingCursor } from "./LandingCursor";
import {
  ArrowRight,
  BookOpen,
  Brain,
  GraduationCap,
  Leaf,
  MessageCircle,
  Sparkles,
  Users,
} from "lucide-react";

const PAGES = 5;

function Experience() {
  return (
    <ScrollControls pages={PAGES} damping={0.25} distance={1}>
      <ClassroomOSScrollScene />
      <Scroll html style={{ width: "100%" }}>
        <div className="w-screen">
          {/* ACT 1 — Warm welcome, dual paths */}
          <section className="relative flex h-screen flex-col items-center justify-center px-6 text-center">
            <div className="clay-orb mb-8 h-24 w-24 animate-float" />
            <span className="section-label">Organic Learning Intelligence</span>
            <h1 className="heading-display mt-4 max-w-3xl text-5xl font-bold text-text md:text-7xl">
              A classroom that{" "}
              <span className="text-sage italic">knows every learner</span>
            </h1>
            <p className="mt-6 max-w-lg text-muted">
              Biophilic design meets AI gap-mapping — calm, focused, growth-oriented.
            </p>
            <p className="mt-2 text-xs text-sage/70">200+ schools · K-12 through college</p>
            <p className="mt-4 max-w-prose text-sm text-muted">
              For district admins, classroom teachers, and students who need personalized paths — not one-size-fits-all worksheets.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link href="/signup?role=teacher" className="btn-teacher px-8 py-4">
                <GraduationCap size={20} /> I&apos;m a Teacher
              </Link>
              <Link href="/signup?role=student" className="btn-student px-8 py-4">
                <Users size={20} /> I&apos;m a Student
              </Link>
            </div>
            <p className="absolute bottom-10 font-display text-sm text-sage/50">Scroll to explore layers ↓</p>
          </section>

          {/* ACT 2 — Lesson path (left rail layout — unique) */}
          <section className="relative flex h-screen items-center px-6 md:px-16">
            <div className="flex w-full max-w-4xl gap-8">
              <div className="hidden w-1 shrink-0 rounded-full bg-gradient-to-b from-sage via-sage/40 to-transparent md:block" />
              <div>
                <span className="section-label">Micro-Gap Mapping</span>
                <h2 className="heading-display mt-4 text-4xl font-bold text-text md:text-5xl">
                  Not whole units.
                  <br />
                  <span className="text-chalk">Exact sub-skills.</span>
                </h2>
                <div className="mt-8 space-y-4">
                  {[
                    { skill: "Fractions · unlike denominators", status: "Gap detected", dot: "bg-attention" },
                    { skill: "Reciprocal rule · mixed numbers", status: "Needs work", dot: "bg-attention" },
                    { skill: "Linear equations · one variable", status: "Mastered", dot: "bg-sage" },
                  ].map((item) => (
                    <div key={item.skill} className="clay-card flex items-center gap-4 p-4 backdrop-blur-sm">
                      <div className={`h-3 w-3 rounded-full ${item.dot}`} />
                      <div>
                        <p className="text-sm font-semibold text-text">{item.skill}</p>
                        <p className="text-xs text-muted">{item.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-6 text-xs text-muted">Placement test takes ~10 minutes per student.</p>
              </div>
            </div>
          </section>

          {/* ACT 3 — Staggered feature masonry */}
          <section id="features" className="relative flex h-screen items-center justify-center px-6">
            <div className="w-full max-w-5xl">
              <h2 className="heading-display text-center text-4xl font-bold text-text">
                Built for both sides of the desk
              </h2>
              <p className="mt-2 text-center text-sm text-muted">Teachers get clarity. Students get paths.</p>
              <p className="mx-auto mt-4 max-w-prose text-center text-sm text-muted">
                ClassroomOS maps mastery at the sub-skill level — so a struggling student gets targeted practice on unlike denominators, not a full unit review they already know.
              </p>
              <div className="mt-10 grid gap-4 md:grid-cols-3 md:grid-rows-2">
                <div className="clay-card clay-card-hover p-6 md:row-span-2">
                  <Brain className="mb-3 h-6 w-6 text-sage" />
                  <h3 className="font-display text-xl font-bold text-text">Gap Mapping</h3>
                  <p className="mt-2 text-sm text-muted">Micro-concept diagnosis at the sub-skill level — not vague labels.</p>
                </div>
                <div className="clay-card clay-card-hover p-6">
                  <MessageCircle className="mb-3 h-5 w-5 text-sage" />
                  <h3 className="font-semibold text-text">AI Tutor</h3>
                  <p className="mt-1 text-xs text-muted">Socratic guidance at reading level</p>
                </div>
                <div className="clay-card clay-card-hover p-6">
                  <BookOpen className="mb-3 h-5 w-5 text-chalk" />
                  <h3 className="font-semibold text-text">Adaptive Paths</h3>
                  <p className="mt-1 text-xs text-muted">Lessons grow with each student</p>
                </div>
                <div className="clay-card clay-card-hover p-6 md:col-span-2">
                  <Users className="mb-3 h-5 w-5 text-sage" />
                  <h3 className="font-semibold text-text">Teacher Dashboard</h3>
                  <p className="mt-1 text-sm text-muted">See who needs help and exactly why — real-time alerts and weekly reports.</p>
                </div>
              </div>
            </div>
          </section>

          {/* ACT 4 — Journey timeline */}
          <section id="how-it-works" className="relative flex h-screen items-center px-6 md:px-20">
            <div className="w-full max-w-2xl">
              <span className="section-label">The Journey</span>
              <h2 className="heading-display mt-2 text-4xl font-bold text-text">From placement to growth</h2>
              <p className="mt-3 max-w-prose text-sm text-muted">
                Schools using ClassroomOS report 23% faster gap closure and 40% less teacher prep time on differentiation.
              </p>
              <div className="mt-10 space-y-6">
                {[
                  { step: "01", title: "Placement Test", desc: "10-minute adaptive assessment per student" },
                  { step: "02", title: "Concept Map", desc: "Visual gap map at micro-skill level" },
                  { step: "03", title: "Personalized Path", desc: "Lessons targeted to exact gaps" },
                  { step: "04", title: "Teacher Insights", desc: "Real-time alerts and weekly reports" },
                ].map((item) => (
                  <div key={item.step} className="flex gap-5">
                    <div className="clay-step flex h-11 w-11 shrink-0 items-center justify-center font-display text-sm text-sage">
                      {item.step}
                    </div>
                    <div>
                      <h3 className="font-bold text-text">{item.title}</h3>
                      <p className="text-sm text-muted">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ACT 5 — CTA */}
          <section id="users" className="relative flex min-h-screen flex-col items-center justify-center px-6 py-20">
            <Leaf className="mb-4 h-8 w-8 text-sage" />
            <h2 className="heading-display text-center text-4xl font-bold text-text md:text-5xl">
              The classroom reimagined
            </h2>
            <p className="mt-4 text-center text-muted">Calm · Focused · Growth-oriented</p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link href="/signup?role=teacher" className="btn-teacher">Start as Teacher</Link>
              <Link href="/signup?role=student" className="btn-student">Start as Student</Link>
              <Link href="/login?demo=1" className="btn-primary gap-2">
                Try Demo <ArrowRight size={16} />
              </Link>
            </div>
            <footer className="mt-20 w-full max-w-4xl border-t border-border pt-8 text-center">
              <span className="text-sm text-muted">&copy; 2026 ClassroomOS AI</span>
              <p className="mt-2 text-xs text-muted">Free pilot for schools · FERPA compliant</p>
            </footer>
          </section>
        </div>
      </Scroll>
    </ScrollControls>
  );
}

export function ClassroomOSExperience() {
  return (
    <div className="landing-page relative h-screen w-full overflow-hidden bg-chalkboard">
      <div className="chalkboard-grid pointer-events-none fixed inset-0 z-[2] opacity-40" />
      <div className="clay-glow pointer-events-none fixed inset-0 z-[2]" />
      <div className="fixed left-0 right-0 top-0 z-50">
        <LandingHeader />
      </div>
      <LandingCursor variant="classroomos" />
      <Canvas
        camera={{ position: [0, 0, 8], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        style={{ position: "fixed", inset: 0, zIndex: 1 }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={["#0A1A0F"]} />
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </Canvas>
    </div>
  );
}
