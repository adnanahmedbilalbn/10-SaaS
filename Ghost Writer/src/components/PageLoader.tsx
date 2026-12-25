export function PageLoader() {
  return (
    <div
      className="page-loader fixed inset-0 z-[200] flex flex-col items-center justify-center bg-canvas"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="page-loader-ghostwriter-wrap" aria-hidden>
        <div className="page-loader-ghostwriter-nib" />
        <div className="page-loader-ghostwriter-stroke" />
      </div>
      <p className="mt-10 font-display text-sm italic text-accent">
        Drafting your voice…
      </p>
    </div>
  );
}
