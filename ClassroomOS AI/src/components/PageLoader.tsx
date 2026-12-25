export function PageLoader() {
  return (
    <div
      className="page-loader fixed inset-0 z-[200] flex flex-col items-center justify-center bg-chalkboard"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="page-loader-classroomos-wrap" aria-hidden>
        <div className="page-loader-classroomos-leaf" />
        <div className="page-loader-classroomos-seed" />
      </div>
      <p className="mt-10 text-[11px] font-semibold uppercase tracking-[0.35em] text-sage">
        Preparing your classroom…
      </p>
    </div>
  );
}
