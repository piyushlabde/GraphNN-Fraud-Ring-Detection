import { motion } from "framer-motion";

export interface DistributionBarProps {
  buckets: { bucket: string; ratio: number }[];
  color?: string;
  highlight?: number;
  formatY?: (v: number) => string;
}

// 5-bucket distribution with vertical bars — used for fraud probability distribution.
export function DistributionBar({ buckets, color = "#5ad3e6", highlight, formatY }: DistributionBarProps) {
  const W = 100;
  const H = 56;
  const pad = 8;
  const barW = (W - pad * 2) / buckets.length;
  const max = Math.max(...buckets.map((b) => b.ratio)) || 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="none">
      {buckets.map((b, i) => {
        const h = (b.ratio / max) * (H - 18);
        const x = pad + i * barW + 1.5;
        const y = H - 14 - h;
        const isHi = highlight === i;
        return (
          <g key={b.bucket}>
            <motion.rect
              x={x}
              y={y}
              width={barW - 3}
              height={h < 0.5 ? 0.5 : h}
              rx={1.2}
              fill={isHi ? "#ff5f6b" : color}
              initial={{ height: 0, y: H - 14 }}
              whileInView={{ height: h, y }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: i * 0.08, ease: [0.22, 0.61, 0.36, 1] }}
              style={{ transformBox: "view-box" }}
            />
            <text x={x + (barW - 3) / 2} y={H - 4} fontSize="2.6" textAnchor="middle" fill="rgba(255,255,255,0.4)">
              {b.bucket}
            </text>
            <text x={x + (barW - 3) / 2} y={Math.max(4, y - 2)} fontSize="3.2" textAnchor="middle" fill="rgba(255,255,255,0.7)">
              {Math.round(b.ratio * 100)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}
