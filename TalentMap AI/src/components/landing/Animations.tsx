"use client";

import { useEffect, useRef } from "react";

export function StatsBar() {
  const stats = [
    { value: "22%", label: "Average reply rate" },
    { value: "3%", label: "Industry cold outreach avg" },
    { value: "847", label: "Candidates sourced today" },
    { value: "12min", label: "Avg profile build time" },
  ];

  return (
    <section className="border-y border-border bg-surface/50 py-8">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="text-center">
            <div className="metric-value text-3xl font-bold text-citrus">{stat.value}</div>
            <div className="mt-1 text-xs text-muted">{stat.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function IntegrationMarquee() {
  const sources = ["GitHub", "LinkedIn", "Google Scholar", "ArXiv", "Stack Overflow", "Proxycurl", "Hunter.io", "Crunchbase", "Clearbit", "Perplexity"];
  const doubled = [...sources, ...sources];

  return (
    <section className="overflow-hidden border-b border-border py-6">
      <div className="flex animate-marquee whitespace-nowrap">
        {doubled.map((s, i) => (
          <span key={i} className="mx-8 text-sm font-medium text-muted">
            {s}
          </span>
        ))}
      </div>
    </section>
  );
}

export function ParallaxSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 animate-parallax opacity-5">
        <div
          className="h-full w-full bg-cover bg-center"
          style={{ backgroundImage: "url(https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=1920&q=80)" }}
        />
      </div>
      <div className="relative">{children}</div>
    </section>
  );
}

export function SourcingAnimation() {
  const candidates = [
    { name: "Alex R.", role: "Senior ML Engineer", score: 92, source: "GitHub" },
    { name: "Priya S.", role: "ML Engineer", score: 88, source: "LinkedIn" },
    { name: "James O.", role: "Staff Backend", score: 94, source: "GitHub" },
  ];

  return (
    <div className="relative mx-auto max-w-md">
      <div className="card overflow-hidden p-6 shadow-glow-lg">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-citrus">Live Sourcing</span>
          <span className="pulse-dot" />
        </div>
        <div className="space-y-3">
          {candidates.map((c, i) => (
            <div
              key={c.name}
              className="flex items-center justify-between rounded-card border border-border bg-surface-raised p-3 animate-slide-in"
              style={{ animationDelay: `${i * 200}ms` }}
            >
              <div>
                <div className="text-sm font-medium text-text">{c.name}</div>
                <div className="text-xs text-muted">{c.role} · {c.source}</div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-citrus text-xs font-bold text-citrus">
                {c.score}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-border">
          <div className="h-full w-3/4 animate-shimmer rounded-full bg-citrus" style={{ backgroundSize: "200% 100%", backgroundImage: "linear-gradient(90deg, #F59E0B, #D97706, #F59E0B)" }} />
        </div>
      </div>
      <div className="absolute -right-8 -top-8 h-24 w-24 animate-rotate rounded-full border border-citrus/20" />
      <div className="absolute -bottom-6 -left-6 h-16 w-16 animate-rotate-reverse rounded-full border border-citrus/10" />
    </div>
  );
}

export function OrbitAnimation() {
  const items = ["GitHub", "LinkedIn", "Scholar", "ArXiv", "Stack Overflow", "Claude AI"];
  return (
    <div className="relative mx-auto flex h-64 w-64 items-center justify-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-citrus bg-citrus/10 shadow-citrus">
        <span className="text-sm font-bold text-citrus">Claude</span>
      </div>
      {items.map((item, i) => {
        const angle = (i / items.length) * 360;
        return (
          <div
            key={item}
            className="absolute animate-orbit"
            style={{
              animationDelay: `${i * -2}s`,
              transform: `rotate(${angle}deg) translateX(120px) rotate(-${angle}deg)`,
            }}
          >
            <div className="rounded-card border border-border bg-surface px-3 py-1.5 text-xs text-muted">
              {item}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function FloatingProfiles() {
  const profiles = [
    { img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100", name: "Alex R.", score: 92 },
    { img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", name: "Priya S.", score: 88 },
    { img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100", name: "Marcus C.", score: 85 },
  ];

  return (
    <div className="relative h-80">
      {profiles.map((p, i) => (
        <div
          key={p.name}
          className={`absolute card p-4 shadow-card ${i === 0 ? "left-0 top-0 animate-float" : i === 1 ? "right-0 top-12 animate-float-delay" : "bottom-0 left-1/3 animate-float-slow"}`}
        >
          <img src={p.img} alt={p.name} className="mb-2 h-12 w-12 rounded-full object-cover" />
          <div className="text-sm font-medium text-text">{p.name}</div>
          <div className="text-xs text-citrus">{p.score}% match</div>
        </div>
      ))}
    </div>
  );
}

export function OutreachPreview() {
  return (
    <div className="card mx-auto max-w-lg overflow-hidden">
      <div className="border-b border-border bg-surface-raised px-4 py-2">
        <span className="text-xs text-muted">Generated outreach · Alex Rivera</span>
      </div>
      <div className="p-4 text-sm leading-relaxed text-muted">
        <p className="animate-fade-in">
          Hi Alex — I noticed your work on <span className="text-citrus">ml-pipeline-kit</span> (847 stars),
          specifically how you&apos;ve approached production ML inference at scale. At Nexus Labs, we&apos;re
          building a Senior ML Engineer team focused on similar problems.
        </p>
        <p className="mt-3 animate-fade-in animate-delay-200">
          Would you be open to a 20-minute call this week to explore whether there&apos;s a fit?
        </p>
      </div>
      <div className="border-t border-border px-4 py-2">
        <span className="text-xs text-citrus">✓ Referenced specific GitHub project · 32% reply rate for this pattern</span>
      </div>
    </div>
  );
}

export function useParallax(speed = 0.5) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const offset = (window.innerHeight - rect.top) * speed * 0.1;
      el.style.transform = `translateY(${Math.min(offset, 50)}px)`;
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [speed]);
  return ref;
}
