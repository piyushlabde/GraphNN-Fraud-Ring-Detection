import { motion } from "framer-motion";

export interface RiskDonutProps {
  data: { bucket: string; count: number }[];
}

// Account risk breakdown donut — animated ring burn-in.
export function RiskDonut({ data }: RiskDonutProps) {
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const R = 18;
  const r = 11;
  const C = 2 * Math.PI * r;
  const colors: Record<string, string> = {
    normal: "#43d9a6",
    suspicious: "#5ad3e6",
    high: "#f5b14a",
    fraud: "#ff5f6b",
  };
  let offset = 0;
  return (
    <svg viewBox="-22 -22 44 44" className="w-full h-full">
      <circle r={R} fill="rgba(255,255,255,0.02)" />
      <circle r={R + 4} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.3" />
      <g transform="rotate(-90)">
        {data.map((d) => {
          const len = (d.count / total) * C;
          const seg = (
            <motion.circle
              key={d.bucket}
              r={r}
              fill="none"
              stroke={colors[d.bucket] || "#888"}
              strokeWidth="3.5"
              strokeDasharray={`${len} ${C - len}`}
              strokeDashoffset={-offset}
              initial={{ strokeDasharray: `0 ${C}` }}
              whileInView={{ strokeDasharray: `${len} ${C - len}` }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
            />
          );
          offset += len;
          return seg;
        })}
      </g>
      <text textAnchor="middle" dy="-0.2" fontSize="5" fill="rgba(255,255,255,0.7)">
        {Math.round(total / 1000)}k
      </text>
      <text textAnchor="middle" dy="5" fontSize="2.4" fill="rgba(255,255,255,0.4)" letterSpacing="0.2">
        ACCOUNTS
      </text>
    </svg>
  );
}
