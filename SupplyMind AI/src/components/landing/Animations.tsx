"use client";

export function AnimatedGlobe() {
  return (
    <div className="relative mx-auto h-[400px] w-[400px]">
      <div className="absolute inset-0 animate-rotate rounded-full border border-neon/20" />
      <div className="absolute inset-4 animate-rotate-reverse rounded-full border border-neon/10" />
      <div className="absolute inset-8 animate-rotate rounded-full border border-dashed border-neon/15" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative h-48 w-48 overflow-hidden rounded-full bg-surface shadow-neon">
          <div
            className="absolute inset-0 animate-parallax bg-cover bg-center opacity-60"
            style={{ backgroundImage: "url(https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&q=80)" }}
          />
          <div className="cargo-grid absolute inset-0 opacity-40" />
        </div>
      </div>
      {[
        { top: "15%", left: "60%", delay: "0s" },
        { top: "40%", left: "75%", delay: "0.5s" },
        { top: "65%", left: "30%", delay: "1s" },
        { top: "25%", left: "20%", delay: "1.5s" },
        { top: "70%", left: "65%", delay: "2s" },
        { top: "50%", left: "10%", delay: "0.8s" },
      ].map((dot, i) => (
        <div
          key={i}
          className="absolute"
          style={{ top: dot.top, left: dot.left, animationDelay: dot.delay }}
        >
          <span className="pulse-dot block" />
        </div>
      ))}
    </div>
  );
}

export function StatsBar() {
  const stats = [
    "47 geopolitical events monitored today",
    "12 port disruptions tracked",
    "8 weather events flagged",
    "156 suppliers under active surveillance",
    "3 critical alerts in last hour",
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
    { title: "Geopolitical", value: "HIGH", color: "text-risk-high", img: "photo-1526304640581-3344db279531" },
    { title: "Port Status", value: "87% CAP", color: "text-risk-medium", img: "photo-1494412511400-8960d7d4e902" },
    { title: "Weather", value: "CLEAR", color: "text-neon", img: "photo-1504608524841-07ffad7da83b" },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {cards.map((card, i) => (
        <div
          key={card.title}
          className={`card-hover card overflow-hidden animate-fade-up animate-delay-${(i + 1) * 100}`}
        >
          <div
            className="h-32 bg-cover bg-center opacity-40"
            style={{ backgroundImage: `url(https://images.unsplash.com/${card.img}?w=400&q=80)` }}
          />
          <div className="p-4">
            <p className="text-xs text-muted">{card.title}</p>
            <p className={`font-display text-2xl font-bold ${card.color}`}>{card.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ParallaxSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`relative overflow-hidden ${className}`}>
      <div className="cargo-grid absolute inset-0 opacity-20" />
      {children}
    </section>
  );
}
