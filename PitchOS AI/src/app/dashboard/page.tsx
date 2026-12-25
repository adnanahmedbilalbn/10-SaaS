import { AppLayout } from "@/components/AppLayout";
import { getSessionUser } from "@/lib/auth/session";
import { getDashboardMetrics, getCompanyProfile } from "@/lib/db";
import Link from "next/link";
import { ArrowRight, FileText, Users, Mail, Presentation, HelpCircle, BookOpen } from "lucide-react";

export default async function DashboardPage() {
  const user = await getSessionUser();
  const metrics = user ? await getDashboardMetrics(user.id) : null;
  const profile = user ? await getCompanyProfile(user.id) : null;

  const steps = [
    { href: "/intake", label: "Company Intake", icon: FileText, done: metrics?.intakeComplete, desc: "15 questions about your company" },
    { href: "/narrative", label: "Narrative Builder", icon: BookOpen, done: (metrics?.narrativeSections || 0) > 0, desc: "AI-generated investor story" },
    { href: "/investors", label: "Investor Matching", icon: Users, done: (metrics?.investorMatches || 0) > 0, desc: "50 thesis-aligned investors" },
    { href: "/outreach", label: "Outreach Hub", icon: Mail, done: (metrics?.outreachActive || 0) > 0, desc: "Personalized cold emails" },
    { href: "/deck", label: "Pitch Deck", icon: Presentation, done: (metrics?.deckSlides || 0) > 0, desc: "12-slide deck outline" },
    { href: "/qa", label: "Q&A Prep", icon: HelpCircle, done: (metrics?.qaPrepared || 0) > 0, desc: "VC question flashcards" },
  ];

  return (
    <AppLayout
      user={user}
      title={`Welcome back${user ? `, ${user.full_name.split(" ")[0]}` : ""}`}
      subtitle={profile?.intake?.company_name || "Complete your intake to get started"}
    >
      {!metrics?.intakeComplete && (
        <div className="mb-8 rounded-card border border-signal/30 bg-signal/5 p-6">
          <h3 className="font-display font-bold text-text">Start your fundraising journey</h3>
          <p className="mt-2 text-sm text-muted">
            Complete the 15-question intake to unlock AI narrative, investor matching, and outreach.
          </p>
          <Link href="/intake" className="btn-primary mt-4 inline-flex">
            Start Intake <ArrowRight size={16} />
          </Link>
        </div>
      )}

      <div className="mb-8 grid gap-4 md:grid-cols-4">
        {[
          { label: "Investor Matches", value: metrics?.investorMatches || 0, suffix: "" },
          { label: "Avg Match Score", value: metrics?.avgMatchScore || 0, suffix: "%" },
          { label: "Outreach Active", value: metrics?.outreachActive || 0, suffix: "" },
          { label: "Meetings", value: metrics?.meetingsScheduled || 0, suffix: "" },
        ].map((m) => (
          <div key={m.label} className="card p-5">
            <p className="text-xs text-muted">{m.label}</p>
            <p className="mt-1 font-display text-3xl font-bold text-signal">
              {m.value}{m.suffix}
            </p>
          </div>
        ))}
      </div>

      <h2 className="mb-4 font-display text-lg font-bold text-text">Fundraising Pipeline</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {steps.map((step) => (
          <Link key={step.href} href={step.href} className="card card-hover p-5">
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-card bg-signal/10">
                <step.icon className="h-5 w-5 text-signal" />
              </div>
              {step.done && (
                <span className="rounded bg-signal/10 px-2 py-0.5 text-[10px] text-signal">Complete</span>
              )}
            </div>
            <h3 className="mt-4 font-display font-bold text-text">{step.label}</h3>
            <p className="mt-1 text-sm text-muted">{step.desc}</p>
          </Link>
        ))}
      </div>
    </AppLayout>
  );
}
