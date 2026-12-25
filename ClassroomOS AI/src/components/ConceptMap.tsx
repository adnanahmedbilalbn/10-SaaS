import type { ConceptMastery } from "@/types";
import { CONCEPTS, getConceptById } from "@/lib/mock-data";

interface ConceptMapProps {
  mastery: ConceptMastery[];
  compact?: boolean;
}

export function ConceptMap({ mastery, compact = false }: ConceptMapProps) {
  return (
    <div className={`grid gap-3 ${compact ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"}`}>
      {CONCEPTS.map((concept) => {
        const m = mastery.find((x) => x.concept_id === concept.id);
        const status = m?.status || "not_started";

        const nodeClass =
          status === "mastered"
            ? "concept-node-mastered"
            : status === "in_progress"
              ? "concept-node-progress"
              : status === "struggling"
                ? "concept-node-struggling"
                : "concept-node-not-started";

        return (
          <div
            key={concept.id}
            className={`rounded-card p-3 text-center transition-all ${nodeClass}`}
            title={m?.specific_gap || concept.description}
          >
            <div className={`font-semibold ${compact ? "text-xs" : "text-sm"}`}>{concept.name}</div>
            {m && m.mastery > 0 && (
              <div className="mt-1 text-xs opacity-80">{m.mastery}%</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ConceptMapLegend() {
  return (
    <div className="flex flex-wrap gap-4 text-xs text-muted">
      <span className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded bg-sage" /> Mastered
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded bg-attention/80" /> In progress
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded bg-surface-raised ring-2 ring-attention" /> Struggling
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded bg-surface-raised" /> Not yet reached
      </span>
    </div>
  );
}

export function getConceptName(id: string): string {
  return getConceptById(id)?.name || id.replace(/-/g, " ");
}
