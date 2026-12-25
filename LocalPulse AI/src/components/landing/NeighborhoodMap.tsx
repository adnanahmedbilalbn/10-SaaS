"use client";

export function NeighborhoodMap() {
  const businesses = [
    { x: 120, y: 80, name: "Bella's Bistro", highlight: true },
    { x: 280, y: 60, name: "Main St. Pizza", highlight: false },
    { x: 200, y: 150, name: "Trattoria Roma", highlight: false },
    { x: 350, y: 130, name: "Pasta House", highlight: false },
    { x: 80, y: 180, name: "Nonna's Kitchen", highlight: false },
    { x: 300, y: 200, name: "Coffee Shop", highlight: false },
    { x: 160, y: 240, name: "Salon", highlight: false },
    { x: 400, y: 90, name: "Retail", highlight: false },
  ];

  return (
    <div className="relative w-full max-w-lg">
      <svg viewBox="0 0 480 320" className="w-full" aria-label="Neighborhood map with business markers">
        <defs>
          <radialGradient id="amberGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFA500" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#FFA500" stopOpacity="0" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background */}
        <rect width="480" height="320" fill="#231800" rx="8" />

        {/* Grid streets */}
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={`grid-${i}`}>
            <line x1="0" y1={64 * i} x2="480" y2={64 * i} stroke="#3D2C00" strokeWidth="2" />
            <line x1={96 * i} y1="0" x2={96 * i} y2="320" stroke="#3D2C00" strokeWidth="2" />
          </g>
        ))}

        {/* Main street */}
        <rect x="180" y="0" width="40" height="320" fill="#2E2000" opacity="0.6" />
        <rect x="0" y="120" width="480" height="30" fill="#2E2000" opacity="0.6" />

        {/* Park */}
        <ellipse cx="420" cy="250" rx="40" ry="30" fill="#2E2000" opacity="0.5" />
        <text x="420" y="254" textAnchor="middle" fill="#9A7A40" fontSize="9">Park</text>

        {/* Business blocks */}
        {[
          { x: 20, y: 20, w: 60, h: 40 },
          { x: 100, y: 20, w: 50, h: 35 },
          { x: 240, y: 20, w: 55, h: 30 },
          { x: 20, y: 160, w: 45, h: 50 },
          { x: 280, y: 160, w: 60, h: 45 },
        ].map((block, i) => (
          <rect key={i} x={block.x} y={block.y} width={block.w} height={block.h} fill="#2E2000" rx="4" opacity="0.7" />
        ))}

        {/* Markers */}
        {businesses.map((biz, i) => (
          <g key={i}>
            {biz.highlight && (
              <circle cx={biz.x} cy={biz.y} r="28" fill="url(#amberGlow)" className="animate-pulse" />
            )}
            <circle
              cx={biz.x}
              cy={biz.y}
              r={biz.highlight ? 10 : 6}
              fill={biz.highlight ? "#FFA500" : "#9A7A40"}
              filter={biz.highlight ? "url(#glow)" : undefined}
              className={biz.highlight ? "animate-glow" : ""}
            />
            {biz.highlight && (
              <text x={biz.x} y={biz.y - 18} textAnchor="middle" fill="#FFA500" fontSize="11" fontWeight="600">
                {biz.name}
              </text>
            )}
          </g>
        ))}

        {/* Legend */}
        <rect x="10" y="290" width="140" height="22" fill="#1A1200" rx="4" opacity="0.8" />
        <circle cx="24" cy="301" r="5" fill="#FFA500" />
        <text x="36" y="305" fill="#9A7A40" fontSize="9">Your business — visible</text>
      </svg>
    </div>
  );
}
