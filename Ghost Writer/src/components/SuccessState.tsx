import { Check } from "lucide-react";

export function SuccessState({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-accent/20 bg-accent-soft px-6 py-4">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent">
        <Check size={16} className="text-white" />
      </div>
      <span className="text-sm font-medium text-ink">{message}</span>
    </div>
  );
}
