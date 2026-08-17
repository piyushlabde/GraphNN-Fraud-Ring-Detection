import { AnalyticsPayload, NetworkPayload } from "./types";
import { bandFromRisk } from "./generator";

// Frontend has a small precomputed demo extract available even when the FastAPI
// backend is offline. The big dataset is generated lazily on the backend.

export function buildDemoCache(
  generate: (opts?: { seed?: number; communities?: number; perCommunity?: number; ringCommunities?: number[] }) => NetworkPayload
) {
  const network = generate({ seed: 1729, communities: 14, perCommunity: 22, ringCommunities: [2, 4, 7] });

  const satisfactory: AnalyticsPayload = {
    fraudProbabilityDistribution: [
      { bucket: "0.0–0.2", ratio: 0.74 },
      { bucket: "0.2–0.4", ratio: 0.13 },
      { bucket: "0.4–0.6", ratio: 0.06 },
      { bucket: "0.6–0.8", ratio: 0.04 },
      { bucket: "0.8–1.0", ratio: 0.03 },
    ],
    transactionVolume: buildVolume(),
    suspiciousActivity: buildSuspicious(),
    riskDistribution: [
      { bucket: "normal", count: 24015 },
      { bucket: "suspicious", count: 417 },
      { bucket: "high", count: 96 },
      { bucket: "fraud", count: 38 },
    ],
    ringSizeDistribution: [
      { size: 3, count: 11 },
      { size: 5, count: 9 },
      { size: 8, count: 6 },
      { size: 12, count: 4 },
      { size: 15, count: 1 },
    ],
    graphDensity: 0.0042,
    avgDegree: 4.6,
    detectionAccuracy: 0.947,
    isDemo: true,
  };

  return { network, analytics: satisfactory };
}

function buildVolume() {
  const days = 28;
  const t0 = Date.UTC(2026, 6, 1) / 1000;
  const out: { t: string; legitimate: number; suspicious: number }[] = [];
  for (let i = 0; i < days; i++) {
    const dow = new Date((t0 + i * 86400) * 1000).getUTCDay();
    const weekend = dow === 0 || dow === 6;
    const base = 3200 + (weekend ? -900 : 0);
    const spike = i === 9 || i === 17 ? 1400 : 0;
    const noise = Math.sin(i * 0.7) * 240;
    out.push({
      t: (t0 + i * 86400).toString(),
      legitimate: Math.max(100, Math.round(base + noise)),
      suspicious: Math.round(80 + spike + Math.sin(i * 0.4) * 30),
    });
  }
  return out;
}

function buildSuspicious() {
  const days = 28;
  const t0 = Date.UTC(2026, 6, 1) / 1000;
  const out: { t: string; count: number }[] = [];
  for (let i = 0; i < days; i++) {
    const spike = i === 9 ? 38 : i === 17 ? 52 : i === 23 ? 24 : 0;
    out.push({
      t: (t0 + i * 86400).toString(),
      count: 6 + Math.round(Math.sin(i * 0.5) * 3) + spike,
    });
  }
  return out;
}
