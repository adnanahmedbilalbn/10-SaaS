"use client";

export function IronGrid() {
  return (
    <div className="iron-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
  );
}

export function RotatingRings() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden>
      <div className="absolute h-[500px] w-[500px] animate-rotate rounded-full border border-gold/20" />
      <div className="absolute h-[380px] w-[380px] animate-rotate-reverse rounded-full border border-gold/10" />
      <div className="absolute h-[260px] w-[260px] animate-rotate rounded-full border border-gold/5" />
    </div>
  );
}

export function ParallaxHero({ children }: { children: React.ReactNode }) {
  return <div className="relative">{children}</div>;
}

export function FloatingMetric({
  label,
  value,
  delay = 0,
  className = "",
}: {
  label: string;
  value: string;
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={`card animate-fade-up px-4 py-3 ${className}`}
      style={{ animationDelay: `${delay * 1000}ms` }}
    >
      <div className="font-serif text-lg font-bold text-gold">{value}</div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  );
}

export function GoldPulse() {
  return (
    <div className="relative flex h-3 w-3">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-40" />
      <span className="relative inline-flex h-3 w-3 rounded-full bg-gold" />
    </div>
  );
}

export function MarqueeStrip({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-border py-4">
      <div className="flex animate-marquee whitespace-nowrap">
        {doubled.map((item, i) => (
          <span key={i} className="mx-8 font-serif text-lg text-muted">
            {item} <span className="text-gold">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function OrbitIcon({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-32 w-32 items-center justify-center">
      <div className="absolute inset-0 animate-orbit">{children}</div>
      <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-surface">
        <span className="font-serif text-2xl text-gold">§</span>
      </div>
    </div>
  );
}

export function ParallaxImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-card border border-border ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover animate-parallax"
      />
    </div>
  );
}
