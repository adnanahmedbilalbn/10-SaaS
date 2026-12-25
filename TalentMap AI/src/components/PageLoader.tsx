export function PageLoader() {

  return (

    <div

      className="page-loader fixed inset-0 z-[200] flex flex-col items-center justify-center bg-slate"

      role="status"

      aria-live="polite"

      aria-label="Loading"

    >

      <div className="page-loader-talentmap-radar" aria-hidden>

        <div className="page-loader-talentmap-ring" />

        <div className="page-loader-talentmap-sweep" />

        <span className="page-loader-talentmap-dot" />

        <span className="page-loader-talentmap-dot" />

        <span className="page-loader-talentmap-dot" />

      </div>

      <p className="mt-10 font-display text-[11px] uppercase tracking-[0.35em] text-citrus">

        Scanning talent map…

      </p>

    </div>

  );

}

