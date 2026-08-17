import { motion } from "framer-motion";
import { fmtDate } from "../utils/colors";

export interface TimeSeriesProps {
  data: { t: string; legitimate: number; suspicious: number }[];
}

// Two-series stacked area — legitimate volume + suspicious overlay.
export function TimeSeries({ data }: TimeSeriesProps) {
  const W = 100;
  const H = 56;
  const pad = 4;
  const max = Math.max(...data.map((d) => d.legitimate + d.suspicious)) || 1;
  const xStep = (W - pad * 2) / Math.max(1, data.length - 1);
  const pts = data.map((d, i) => ({
    x: pad + i * xStep,
    yL: H - pad - ((d.legitimate + d.suspicious) / max) * (H - pad * 2),
    yS: H - pad - (d.suspicious / max) * (H - pad * 2),
  }));

  const areaL = [...pts.map((p) => `${p.x},${p.yL}`), `${pts[pts.length - 1].x},${H - pad}`, `${pts[0].x},${H - pad}`].join(" ");
  const areaS = [...pts.map((p) => `${p.x},${p.yS}`), `${pts[pts.length - 1].x},${H - pad}`, `${pts[0].x},${H - pad}`].join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ts-leg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a7bf4" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#3a7bf4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ts-sus" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff5f6b" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ff5f6b" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.polygon
        points={areaL}
        fill="url(#ts-leg)"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      />
      <motion.polygon
        points={areaS}
        fill="url(#ts-sus)"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.15 }}
      />
      <motion.polyline
        points={pts.map((p) => `${p.x},${p.yL}`).join(" ")}
        fill="none"
        stroke="#3a7bf4"
        strokeWidth="0.6"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
      />
      {/* x-axis labels */}
      {data
        .filter((_, i) => i % 7 === 0)
        .map((d, i) => (
          <text
            key={d.t}
            x={pad + i * 7 * xStep}
            y={H - 1}
            fontSize="2.4"
            fill="rgba(255,255,255,0.35)"
            textAnchor="middle"
          >
            {fmtDate(d.t)}
          </text>
        ))}
    </svg>
  );
}
