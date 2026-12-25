import type { TopicCloudItem } from "@/types";

export function TopicCloud({ items }: { items: TopicCloudItem[] }) {
  const maxCount = Math.max(...items.map((i) => i.count), 1);

  return (
    <div className="card p-6">
      <h3 className="mb-4 font-semibold text-text">Topic Cloud</h3>
      <div className="flex flex-wrap gap-3">
        {items.map((item) => {
          const size = 0.7 + (item.count / maxCount) * 0.6;
          const color =
            item.sentiment === "positive"
              ? "text-positive bg-positive/10 border-positive/20"
              : item.sentiment === "negative"
              ? "text-coral bg-coral/10 border-coral/20"
              : "text-muted bg-surface-raised border-border";

          return (
            <span
              key={item.name}
              className={`inline-flex items-center rounded-full border px-3 py-1 ${color}`}
              style={{ fontSize: `${size}rem` }}
            >
              {item.name}
              <span className="ml-1.5 metric-value text-[0.65em] opacity-70">{item.count}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
