"use client";

export function AnimatedInvestorMatch() {
  const investors = [
    { name: "Benchmark Capital", score: 94 },
    { name: "First Round Capital", score: 91 },
    { name: "Bessemer Venture", score: 88 },
    { name: "Index Ventures", score: 86 },
    { name: "a16z Seed", score: 84 },
  ];

  return (
    <div className="relative mx-auto h-[420px] w-full max-w-md">
      <div className="absolute inset-0 animate-rotate rounded-full border border-signal/20" />
      <div className="absolute inset-6 animate-rotate-reverse rounded-full border border-signal/10" />
      <div className="absolute inset-12 animate-rotate rounded-full border border-dashed border-signal/15" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-full max-w-xs overflow-hidden rounded-card border border-border bg-surface p-4 shadow-signal">
          <div className="mb-3 flex items-center gap-2">
            <span className="pulse-dot" />
            <span className="text-xs uppercase tracking-wider text-signal">Matching investors...</span>
          </div>
          <div className="space-y-3">
            {investors.map((inv, i) => (
              <div
                key={inv.name}
                className="animate-fade-up rounded border border-border bg-obsidian p-3"
                style={{ animationDelay: `${i * 200}ms`, opacity: 0 }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-text">{inv.name}</span>
                  <span className="font-display text-sm font-bold text-signal">{inv.score}%</span>
                </div>
                <div className="match-bar mt-2">
                  <div
                    className="match-bar-fill"
                    style={{ "--match-width": `${inv.score}%`, width: `${inv.score}%` } as React.CSSProperties}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatsBar() {
  const stats = [
    "500+ founders raised $240M using PitchOS",
    "50 matched investors per company",
    "94% average thesis alignment score",
    "3.2x higher response rate vs generic outreach",
    "12-slide investor-ready deck in minutes",
  ];

  return (
    <div className="overflow-hidden border-y border-border bg-surface/50 py-3">
      <div className="animate-marquee flex whitespace-nowrap">
        {[...stats, ...stats].map((stat, i) => (
          <span key={i} className="mx-8 flex items-center gap-2 text-sm text-muted">
            <span className="pulse-dot h-1.5 w-1.5" />
            {stat}
          </span>
        ))}
      </div>
    </div>
  );
}

export function FloatingCards() {
  const cards = [
    { title: "Narrative", value: "7 SECTIONS", img: "photo-1552664730-d307ca884978" },
    { title: "Investors", value: "50 MATCHED", img: "photo-1560472354-b33ff0c44a43" },
    { title: "Outreach", value: "3.2x RATE", img: "photo-1557804506-669a67965ba0" },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {cards.map((card, i) => (
        <div
          key={card.title}
          className={`card-hover card overflow-hidden animate-fade-up animate-delay-${(i + 1) * 100}`}
        >
          <div
            className="h-32 bg-cover bg-center opacity-50"
            style={{ backgroundImage: `url(https://images.unsplash.com/${card.img}?w=400&q=80)` }}
          />
          <div className="p-4">
            <p className="text-xs text-muted">{card.title}</p>
            <p className="font-display text-2xl font-bold text-signal">{card.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ParallaxSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`relative overflow-hidden ${className}`}>
      <div className="obsidian-grid absolute inset-0 opacity-20" />
      {children}
    </section>
  );
}

export function RotatingOrbit() {
  return (
    <div className="relative mx-auto h-64 w-64">
      <div className="absolute inset-0 animate-spin-slow rounded-full border border-signal/30" />
      <div className="absolute inset-4 animate-rotate-reverse rounded-full border border-signal/20" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="font-display text-4xl font-bold hero-gradient-text">OS</div>
      </div>
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <div
          key={deg}
          className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2"
          style={{ transform: `rotate(${deg}deg) translateY(-120px)` }}
        >
          <span className="pulse-dot block" />
        </div>
      ))}
    </div>
  );
}

export function HeroParallaxBg() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute -right-20 top-20 h-96 w-96 animate-parallax rounded-full opacity-20"
        style={{ background: "radial-gradient(circle, #7C3AED 0%, transparent 70%)" }}
      />
      <div
        className="absolute -left-32 bottom-20 h-80 w-80 animate-float rounded-full opacity-10"
        style={{ background: "radial-gradient(circle, #4C1D95 0%, transparent 70%)" }}
      />
    </div>
  );
}
