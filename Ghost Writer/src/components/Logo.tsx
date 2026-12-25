import Link from "next/link";

export function Logo({ variant = "default" }: { variant?: "default" | "light" | "dark" }) {
  const textColor = variant === "light" ? "text-white" : "text-ink";
  const subColor = variant === "light" ? "text-zinc-400" : "text-muted";

  return (
    <Link href="/" className="group flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent shadow-glow transition-transform group-hover:scale-105">
        <span className="font-display text-lg text-white">G</span>
      </div>
      <div className="flex flex-col">
        <span className={`text-sm font-bold leading-none ${textColor}`}>GhostWriter</span>
        <span className={`text-[10px] font-medium uppercase tracking-widest ${subColor}`}>AI</span>
      </div>
    </Link>
  );
}
