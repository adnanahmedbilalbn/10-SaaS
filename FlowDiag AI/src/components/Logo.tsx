import Link from "next/link";

export function Logo({ variant = "default" }: { variant?: "default" | "light" }) {
  return (
    <Link href="/" className="group flex items-center gap-2">
      <span className="font-mono text-lg font-semibold text-ink transition-colors group-hover:text-accent">
        FlowDiag
        <span className="text-accent">.</span>
      </span>
    </Link>
  );
}
