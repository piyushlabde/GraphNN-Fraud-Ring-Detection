import { motion } from "framer-motion";

export interface HistogramProps {
  data: { size: number; count: number }[];
}

// Fraud-ring size distribution — discrete bars instead of area.
export function Histogram({ data }: HistogramProps) {
  const W = 100;
  const H = 56;
  const pad = 4;
  const max = Math.max(...data.map((d) => d.count)) || 1;
  const barW = (W - pad * 2) / data.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="none">
      {data.map((d, i) => {
        const h = (d.count / max) * (H - 18);
        const x = pad + i * barW + 1.5;
        const y = H - 14 - h;
        return (
          <g key={i}>
            <motion.rect
              x={x}
              width={barW - 3}
              rx={1}
              fill="#ff5f6b"
              opacity={0.85}
              initial={{ height: 0, y: H - 14 }}
              whileInView={{ height: h, y }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.08 }}
            />
            <text x={x + (barW - 3) / 2} y={H - 4} fontSize="2.6" textAnchor="middle" fill="rgba(255,255,255,0.4)">
              {d.size}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
