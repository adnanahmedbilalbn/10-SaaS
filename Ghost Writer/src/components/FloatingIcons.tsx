"use client";

import {
  PenLine,
  Feather,
  Quote,
  Mic2,
  Linkedin,
  Twitter,
  FileText,
  Sparkles,
  MessageSquare,
  BookOpen,
} from "lucide-react";

const icons = [
  { Icon: PenLine, top: "8%", left: "5%", size: 28, anim: "animate-float" },
  { Icon: Feather, top: "15%", left: "85%", size: 32, anim: "animate-float-slow" },
  { Icon: Quote, top: "25%", left: "12%", size: 24, anim: "animate-float-delay" },
  { Icon: Mic2, top: "60%", left: "8%", size: 26, anim: "animate-float" },
  { Icon: Linkedin, top: "70%", left: "90%", size: 22, anim: "animate-float-slow" },
  { Icon: Twitter, top: "45%", left: "92%", size: 20, anim: "animate-float-delay" },
  { Icon: FileText, top: "80%", left: "20%", size: 30, anim: "animate-float" },
  { Icon: Sparkles, top: "35%", left: "78%", size: 18, anim: "animate-float-slow" },
  { Icon: MessageSquare, top: "55%", left: "15%", size: 22, anim: "animate-float-delay" },
  { Icon: BookOpen, top: "12%", left: "55%", size: 26, anim: "animate-float" },
  { Icon: PenLine, top: "88%", left: "75%", size: 24, anim: "animate-float-slow" },
  { Icon: Quote, top: "40%", left: "3%", size: 20, anim: "animate-float" },
];

export function FloatingIcons() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Subtle dot grid */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(circle, #D4D4D8 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {icons.map(({ Icon, top, left, size, anim }, i) => (
        <div
          key={i}
          className={`absolute ${anim} text-line`}
          style={{ top, left, animationDelay: `${i * 0.4}s` }}
        >
          <div className="rounded-2xl border border-line/60 bg-card/60 p-3 shadow-soft backdrop-blur-sm">
            <Icon size={size} strokeWidth={1.5} className="text-subtle" />
          </div>
        </div>
      ))}

      {/* Soft accent orbs — solid colors only, no gradients */}
      <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-accent-soft/60 blur-3xl" />
      <div className="absolute -left-20 bottom-32 h-80 w-80 rounded-full bg-canvas blur-3xl" />
    </div>
  );
}
