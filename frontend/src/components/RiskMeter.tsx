import { motion } from "framer-motion";
import { RiskBand } from "../data/types";
import { RISK_COLOR, RISK_LABEL } from "../utils/colors";

// Compact horizontal risk bar — used in the live network panel & ring panel.
export function RiskMeter({
  risk,
  band,
  animate = true,
  showLabel = true,
}: {
  risk: number;
  band: RiskBand;
  animate?: boolean;
  showLabel?: boolean;
}) {
  const color = RISK_COLOR[band];
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1.5 text-[11px] text-brand-white/55 tracking-wide">
        {showLabel && (
          <span
            style={{ color }}
            className="uppercase tracking-[0.18em] font-medium"
          >
            {RISK_LABEL[band]}
          </span>
        )}
        <span className="tabular-nums text-brand-white/75">{Math.round(risk * 100)}%</span>
      </div>
      <div className="h-[3px] w-full rounded-full bg-white/8 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color, boxShadow: `0 0 10px ${color}66` }}
          initial={animate ? { width: 0 } : false}
          whileInView={{ width: `${Math.max(2, risk * 100)}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 0.61, 0.36, 1] }}
        />
      </div>
    </div>
  );
}
