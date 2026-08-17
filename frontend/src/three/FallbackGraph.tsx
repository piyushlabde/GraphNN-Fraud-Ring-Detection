// Static SVG fallback shown when WebGL is unavailable or the canvas errored.
// Keeps the visual identity intact for older devices / strict browsers.

import { GraphEdge, GraphNode } from "../data/types";
import { RISK_COLOR } from "../utils/colors";
import { useMemo } from "react";

export function FallbackGraph({
  nodes,
  edges,
  onNodeClick,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onNodeClick?: (id: string | null) => void;
}) {
  // Project 3D positions to 2D — pick the two largest-variance axes.
  const projected = useMemo(() => {
    const xs = nodes.map((n) => n.x);
    const ys = nodes.map((n) => n.y);
    const zs = nodes.map((n) => n.z);
    const variance = (arr: number[]) => {
      const m = arr.reduce((a, b) => a + b, 0) / arr.length;
      return arr.reduce((s, v) => s + (v - m) ** 2, 0);
    };
    const vx = variance(xs);
    const vy = variance(ys);
    const vz = variance(zs);
    const sorted = [vx, vy, vz].sort((a, b) => b - a);
    const axisA = sorted[0] === vx ? "x" : sorted[0] === vy ? "y" : "z";
    const axisB = sorted[1] === vx ? "x" : sorted[1] === vy ? "y" : "z";

    const w = 800;
    const h = 540;
    const proj = (n: GraphNode) => {
      const a = (n as any)[axisA] as number;
      const b = (n as any)[axisB] as number;
      return {
        x: w / 2 + (a / 14) * (w / 2 - 40),
        y: h / 2 + (b / 14) * (h / 2 - 40),
      };
    };
    return { proj, w, h };
  }, [nodes]);

  const id2pos = useMemo(() => {
    const m = new Map<string, { x: number; y: number }>();
    nodes.forEach((n) => m.set(n.id, projected.proj(n)));
    return m;
  }, [nodes, projected]);

  return (
    <svg viewBox={`0 0 ${projected.w} ${projected.h}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      <rect width={projected.w} height={projected.h} fill="#050608" />
      <g opacity={0.4}>
        {edges.map((e) => {
          const a = id2pos.get(e.source);
          const b = id2pos.get(e.target);
          if (!a || !b) return null;
          return (
            <line
              key={e.id}
              x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke={e.suspicious ? "#ff5f6b" : "#3a7bf4"}
              strokeWidth={e.suspicious ? 0.6 : 0.25}
              opacity={e.suspicious ? 0.6 : 0.2}
            />
          );
        })}
      </g>
      <g>
        {nodes.map((n) => {
          const p = id2pos.get(n.id);
          if (!p) return null;
          const r = n.band === "fraud" || n.band === "high" ? 3 : 2;
          return (
            <circle
              key={n.id}
              cx={p.x}
              cy={p.y}
              r={r}
              fill={RISK_COLOR[n.band]}
              opacity={0.9}
              onClick={() => onNodeClick?.(n.id)}
              style={{ cursor: "pointer" }}
            >
              <title>{n.id}</title>
            </circle>
          );
        })}
      </g>
    </svg>
  );
}
