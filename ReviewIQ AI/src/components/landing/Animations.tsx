"use client";

import { useEffect, useRef, useState } from "react";

export function ParallaxSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    function handleScroll() {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const viewportCenter = window.innerHeight / 2;
      setOffset((center - viewportCenter) * 0.05);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div ref={ref} className={className} style={{ transform: `translateY(${offset}px)` }}>
      {children}
    </div>
  );
}

export function StatsBar() {
  const stats = [
    { value: "1.2M+", label: "Reviews Analyzed" },
    { value: "340%", label: "Avg Trend Detection" },
    { value: "47s", label: "Avg Response Time" },
    { value: "4.8★", label: "Customer Rating" },
  ];

  return (
    <div className="border-y border-border bg-surface/50 py-8">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-6 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <div className="metric-value text-3xl font-bold text-coral">{s.value}</div>
            <div className="mt-1 text-sm text-muted">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReviewToTicketAnimation() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setPhase((p) => (p + 1) % 3), 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative mx-auto max-w-2xl">
      <div className="grid gap-4 md:grid-cols-2">
        <div className={`review-card transition-all duration-500 ${phase >= 1 ? "opacity-50 scale-95" : ""}`}>
          <div className="mb-2 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <span key={s} className={`text-sm ${s <= 1 ? "star-filled" : "star-empty"}`}>★</span>
            ))}
            <span className="ml-2 text-xs text-muted">App Store</span>
          </div>
          <p className="text-sm text-text">&ldquo;After v2.1 update I can&apos;t get past onboarding. Keeps crashing.&rdquo;</p>
          <div className="mt-2 text-xs text-muted">— MikeJ_2024 · 2 days ago</div>
        </div>

        <div className={`card border-coral/30 p-4 transition-all duration-500 ${phase >= 1 ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}>
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded bg-coral/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-coral">Linear Ticket</span>
            <span className="text-xs text-muted">BUG-247</span>
          </div>
          <p className="text-sm font-semibold text-text">Fix onboarding crash post-v2.1</p>
          <p className="mt-1 text-xs text-muted">47 related reviews · High priority · v2.1 correlation</p>
          <div className="mt-3 flex gap-2">
            <span className="rounded bg-coral/10 px-2 py-0.5 text-[10px] text-coral">onboarding</span>
            <span className="rounded bg-coral/10 px-2 py-0.5 text-[10px] text-coral">crash</span>
            <span className="rounded bg-coral/10 px-2 py-0.5 text-[10px] text-coral">v2.1</span>
          </div>
        </div>
      </div>

      {phase === 0 && (
        <div className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:block">
          <div className="animate-spin-slow h-8 w-8 rounded-full border-2 border-coral/30 border-t-coral" />
        </div>
      )}
    </div>
  );
}

export function FloatingReviews() {
  const reviews = [
    { rating: 5, text: "Love the new widgets!", sentiment: "positive" },
    { rating: 1, text: "Onboarding broken after update", sentiment: "negative" },
    { rating: 4, text: "Great but needs offline mode", sentiment: "neutral" },
    { rating: 2, text: "App crashes on startup", sentiment: "negative" },
  ];

  return (
    <div className="relative h-64">
      {reviews.map((r, i) => (
        <div
          key={i}
          className={`review-card absolute w-48 animate-float shadow-card ${
            i === 0 ? "left-0 top-0" : i === 1 ? "right-0 top-4 animate-float-delay" : i === 2 ? "bottom-0 left-8 animate-float-slow" : "bottom-4 right-4"
          }`}
          style={{ animationDelay: `${i * 0.5}s` }}
        >
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <span key={s} className={`text-[10px] ${s <= r.rating ? "star-filled" : "star-empty"}`}>★</span>
            ))}
          </div>
          <p className="mt-1 text-xs text-text">{r.text}</p>
        </div>
      ))}
    </div>
  );
}

export function IntegrationMarquee() {
  const sources = ["App Store", "Google Play", "G2", "Capterra", "Trustpilot", "Amazon", "Linear", "Slack"];
  const doubled = [...sources, ...sources];

  return (
    <div className="overflow-hidden py-8">
      <div className="flex animate-marquee gap-12 whitespace-nowrap">
        {doubled.map((s, i) => (
          <span key={i} className="text-lg font-semibold text-muted/60">{s}</span>
        ))}
      </div>
    </div>
  );
}

export function OrbitAnimation() {
  return (
    <div className="relative mx-auto h-64 w-64">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-coral/10">
          <span className="text-2xl font-bold text-coral">AI</span>
        </div>
      </div>
      {["Reviews", "Clusters", "Trends", "Tickets"].map((label, i) => (
        <div
          key={label}
          className="absolute left-1/2 top-1/2 h-full w-full"
          style={{ animation: `orbit ${12 + i * 2}s linear infinite`, animationDelay: `${i * 3}s` }}
        >
          <div className="absolute left-1/2 top-0 -translate-x-1/2 rounded-card border border-border bg-surface px-3 py-1.5 text-xs text-text">
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}

export function TrendChartPreview() {
  const points = [72, 74, 70, 76, 75, 73, 71, 69, 65, 70, 74, 68];
  const max = Math.max(...points);
  const min = Math.min(...points);

  return (
    <div className="card p-6">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-text">Sentiment Trend</span>
        <span className="text-xs text-coral">↓ 340% onboarding complaints</span>
      </div>
      <svg viewBox="0 0 300 80" className="w-full">
        <polyline
          fill="none"
          stroke="#FF6B6B"
          strokeWidth="2"
          points={points.map((p, i) => `${(i / (points.length - 1)) * 280 + 10},${80 - ((p - min) / (max - min)) * 60 - 10}`).join(" ")}
        />
        <line x1="210" y1="0" x2="210" y2="80" stroke="#152840" strokeDasharray="4" />
        <text x="212" y="15" fill="#FF6B6B" fontSize="8">v2.1</text>
      </svg>
    </div>
  );
}
