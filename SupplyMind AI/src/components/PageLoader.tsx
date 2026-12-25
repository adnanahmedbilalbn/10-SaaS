export function PageLoader() {

  return (

    <div

      className="page-loader fixed inset-0 z-[200] flex flex-col items-center justify-center bg-navy"

      role="status"

      aria-live="polite"

      aria-label="Loading"

    >

      <div className="page-loader-supplymind-scan" aria-hidden>

        <div className="page-loader-supplymind-grid" />

        <div className="page-loader-supplymind-line" />

      </div>

      <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.35em] text-neon">

        Monitoring supply chain…

      </p>

    </div>

  );

}

