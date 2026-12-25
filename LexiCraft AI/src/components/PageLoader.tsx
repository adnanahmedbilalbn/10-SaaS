export function PageLoader() {
  return (
    <div
      className="page-loader fixed inset-0 z-[200] flex flex-col items-center justify-center bg-iron"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="page-loader-lexicraft-scales" aria-hidden>
        <div className="page-loader-lexicraft-beam" />
        <div className="page-loader-lexicraft-pan page-loader-lexicraft-pan-left" />
        <div className="page-loader-lexicraft-pan page-loader-lexicraft-pan-right" />
        <div className="page-loader-lexicraft-pillar" />
      </div>
      <p className="mt-10 font-serif text-[11px] uppercase tracking-[0.35em] text-gold">
        Reviewing clauses…
      </p>
    </div>
  );
}
