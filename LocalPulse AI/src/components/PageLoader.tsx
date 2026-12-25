export function PageLoader() {
  return (
    <div
      className="page-loader fixed inset-0 z-[200] flex flex-col items-center justify-center bg-dusk"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="page-loader-localpulse-wrap" aria-hidden>
        <div className="page-loader-localpulse-ring" />
        <div className="page-loader-localpulse-pin" />
      </div>
      <p className="mt-10 font-display text-[11px] font-semibold uppercase tracking-[0.35em] text-amber">
        Mapping your neighborhood…
      </p>
    </div>
  );
}
