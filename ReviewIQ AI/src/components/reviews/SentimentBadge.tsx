import type { Sentiment } from "@/types";

export function SentimentBadge({ sentiment }: { sentiment: Sentiment }) {
  const styles = {
    positive: "sentiment-positive bg-positive/10",
    negative: "sentiment-negative bg-coral/10",
    neutral: "sentiment-neutral bg-surface-raised",
  };

  return (
    <span className={`rounded px-2 py-0.5 text-xs capitalize ${styles[sentiment]}`}>
      {sentiment}
    </span>
  );
}
