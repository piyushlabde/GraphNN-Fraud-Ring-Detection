import { DemoBadge } from "../components/DemoBadge";

export function Footer() {
  return (
    <footer className="border-t border-white/8 py-10 px-6 md:px-10">
      <div className="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-3">
          <Logo />
          <div>
            <div className="font-display font-semibold text-sm tracking-tight">GRAPHNET</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-brand-white/40">Fraud Ring Detection System</div>
          </div>
        </div>
        <div className="flex items-center gap-5 text-[11.5px] text-brand-white/50">
          <a href="#overview" className="hover:text-white">Overview</a>
          <a href="#network" className="hover:text-white">Network</a>
          <a href="#rings" className="hover:text-white">Fraud Rings</a>
          <a href="#methodology" className="hover:text-white">Methodology</a>
        </div>
        <div className="flex flex-col items-end gap-2">
          <DemoBadge label="Synthetic Data · Demonstration Mode" />
          <div className="text-[10.5px] text-brand-white/35">© 2026 GraphNet · Research Project</div>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto mt-8 pt-6 border-t border-white/4 grid md:grid-cols-3 gap-4 text-[11.5px] text-brand-white/45 leading-relaxed">
        <p>
          <span className="text-brand-white/70 block mb-1">Disclaimer</span>
          All data visualized is synthetic, generated locally for demonstration. Do not treat risk scores, ring counts, or accuracy figures as production measurements.
        </p>
        <p>
          <span className="text-brand-white/70 block mb-1">Educational Use</span>
          Built as a college research project exploring Graph Neural Networks for fraud-ring detection in financial transaction graphs.
        </p>
        <p>
          <span className="text-brand-white/70 block mb-1">Replaceable Backend</span>
          The FastAPI backend exposes a clear interface — swap the synthetic generator for a trained PyTorch Geometric model without touching the frontend.
        </p>
      </div>
    </footer>
  );
}

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 32 32" fill="none" aria-hidden>
      <g stroke="#5ad3e6" strokeWidth="1.4" opacity="0.85">
        <line x1="8" y1="9" x2="16" y2="16" />
        <line x1="16" y1="16" x2="24" y2="9" />
        <line x1="16" y1="16" x2="8" y2="23" />
        <line x1="16" y1="16" x2="24" y2="23" />
      </g>
      <g fill="#5ad3e6">
        <circle cx="8" cy="9" r="1.8" />
        <circle cx="24" cy="9" r="1.8" />
        <circle cx="16" cy="16" r="2.6" />
        <circle cx="8" cy="23" r="1.8" />
        <circle cx="24" cy="23" r="1.8" />
      </g>
    </svg>
  );
}
