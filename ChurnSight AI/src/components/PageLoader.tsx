export function PageLoader() {
  return (
    <div
      className="page-loader fixed inset-0 z-[200] flex flex-col items-center justify-center bg-ember"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="page-loader-churnsight-radar" aria-hidden />
      <div className="page-loader-churnsight-ring" aria-hidden />
      <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.35em] text-accent">
        Scanning revenue signals
      </p>
      <p className="mt-2 font-mono text-[10px] text-muted">War room initializing…</p>
    </div>
  );
}
