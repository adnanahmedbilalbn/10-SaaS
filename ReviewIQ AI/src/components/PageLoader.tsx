export function PageLoader() {

  return (

    <div

      className="page-loader fixed inset-0 z-[200] flex flex-col items-center justify-center bg-abyss"

      role="status"

      aria-live="polite"

      aria-label="Loading"

    >

      <div className="page-loader-reviewiq-bars" aria-hidden>

        <span />

        <span />

        <span />

        <span />

        <span />

      </div>

      <p className="mt-10 font-display text-[11px] uppercase tracking-[0.35em] text-coral">

        Analyzing reviews…

      </p>

    </div>

  );

}

