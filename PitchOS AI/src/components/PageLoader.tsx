export function PageLoader() {

  return (

    <div

      className="page-loader fixed inset-0 z-[200] flex flex-col items-center justify-center bg-obsidian"

      role="status"

      aria-live="polite"

      aria-label="Loading"

    >

      <div className="page-loader-pitchos-deck" aria-hidden>

        <div className="page-loader-pitchos-card" />

        <div className="page-loader-pitchos-card" />

        <div className="page-loader-pitchos-card" />

      </div>

      <p className="mt-10 font-display text-[11px] uppercase tracking-[0.35em] text-signal-light">

        Building your pitch…

      </p>

    </div>

  );

}

