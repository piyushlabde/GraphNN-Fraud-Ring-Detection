import { RiskBand } from "../data/types";

// All "data" colors live in the readers' perception layers; the chrome around
// them is grayscale. Keep these saturated enough to read on dark, never neon.

export const RISK_COLOR: Record<RiskBand, string> = {
  normal: "#43d9a6",
  suspicious: "#5ad3e6",
  high: "#f5b14a",
  fraud: "#ff5f6b",
};

export const RISK_LABEL: Record<RiskBand, string> = {
  normal: "Low Risk",
  suspicious: "Suspicious",
  high: "High Risk",
  fraud: "Fraud Ring",
};

export const RISK_TRIPLET: Record<RiskBand, [number, number, number]> = {
  normal: [0.26, 0.85, 0.65],
  suspicious: [0.35, 0.83, 0.9],
  high: [0.96, 0.69, 0.29],
  fraud: [1.0, 0.37, 0.42],
};

export function rgba(ci: [number, number, number], a: number) {
  return `rgba(${Math.round(ci[0] * 255)}, ${Math.round(ci[1] * 255)}, ${Math.round(ci[2] * 255)}, ${a})`;
}

export function fmtInt(n: number) {
  return Math.round(n).toLocaleString("en-US");
}

export function fmtPct(n: number, digits = 1) {
  return `${(n * 100).toFixed(digits)}%`;
}

export function fmtUSD(n: number) {
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(1)}k`;
  return `$${Math.round(n).toLocaleString()}`;
}

export function fmtDate(t: string | number) {
  const d = typeof t === "string" ? new Date(parseInt(t, 10) * 1000) : new Date(t);
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
}
