export function PageLoader() {
  return (
    <div
      className="page-loader fixed inset-0 z-[200] flex flex-col items-center justify-center bg-navy"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="page-loader-flowdiag-terminal" aria-hidden>
        <div className="page-loader-flowdiag-line">
          <span className="page-loader-flowdiag-prompt">&gt;</span>
          <span className="page-loader-flowdiag-cursor" />
        </div>
        <div className="page-loader-flowdiag-bar" />
      </div>
      <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.35em] text-accent">
        Parsing pipeline…
      </p>
    </div>
  );
}
