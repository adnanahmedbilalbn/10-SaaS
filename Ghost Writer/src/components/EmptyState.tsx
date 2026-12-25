import { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-card px-8 py-20 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-soft">
        <Icon size={28} className="text-accent" />
      </div>
      <h3 className="mb-2 text-xl font-semibold text-ink">{title}</h3>
      <p className="mb-8 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      {action}
    </div>
  );
}
