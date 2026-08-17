// API client. Every endpoint tries the FastAPI backend at /api/* and falls
// back to the in-memory demo cache if the backend isn't reachable — the UI
// never breaks during a presentation, and shows DEMO badges accordingly.

import {
  AccountDetail,
  AnalyticsPayload,
  FraudRing,
  GraphNode,
  NetworkPayload,
} from "../data/types";
import { demoCache } from "../data/generator";
import { bandFromRisk } from "../data/generator";

const BASE = "/api";

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchNetwork(): Promise<NetworkPayload> {
  const remote = await getJson<NetworkPayload>("/network");
  if (remote && remote.nodes && remote.nodes.length > 0) return remote;
  // simulate small latency so UI loading state is visible during demo
  await delay(180);
  return demoCache.network;
}

export async function fetchAccount(id: string): Promise<AccountDetail> {
  const remote = await getJson<AccountDetail>(`/accounts/${encodeURIComponent(id)}`);
  if (remote) return remote;
  await delay(140);
  return accountFromDemo(id);
}

export async function fetchFraudRings(): Promise<FraudRing[]> {
  const remote = await getJson<FraudRing[]>("/fraud-rings");
  if (remote && remote.length) return remote;
  await delay(160);
  return demoCache.network.rings;
}

export async function fetchFraudRing(id: string): Promise<FraudRing | null> {
  const remote = await getJson<FraudRing>(`/fraud-rings/${encodeURIComponent(id)}`);
  if (remote) return remote;
  await delay(140);
  return demoCache.network.rings.find((r) => r.id === id) || null;
}

export async function fetchAnalytics(): Promise<AnalyticsPayload> {
  const remote = await getJson<AnalyticsPayload>("/analytics");
  if (remote) return remote;
  await delay(160);
  return demoCache.analytics;
}

export interface AnalyzeResponse {
  edgeCount: number;
  isDemo: boolean;
  results: { accountId: string; riskScore: number; fraudProbability: number; ring: string | null }[];
}

export async function postAnalyze(accountIds: string[]): Promise<AnalyzeResponse> {
  try {
    const res = await fetch(`${BASE}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ account_ids: accountIds }),
    });
    if (res.ok) return (await res.json()) as AnalyzeResponse;
  } catch {
    /* fall through */
  }
  await delay(400);
  // Local mock computation: average risk of selected accounts.
  const results = accountIds.map((id) => {
    const n = demoCache.network.nodes.find((x) => x.id === id);
    const ring = demoCache.network.rings.find((r) => r.entityIds.includes(id));
    return {
      accountId: id,
      riskScore: n ? n.risk : 0,
      fraudProbability: n ? n.risk : 0,
      ring: ring ? ring.id : null,
    };
  });
  return { edgeCount: demoCache.network.edges.length, isDemo: true, results };
}

// ---------------------------------------------------------------------------

function accountFromDemo(id: string): AccountDetail {
  const node = demoCache.network.nodes.find((n) => n.id === id);
  if (!node) {
    return {
      accountId: id,
      riskScore: 0,
      fraudProbability: 0,
      community: "",
      transactions: 0,
      connections: 0,
      band: "normal",
      type: "account",
      recentAmounts: [],
      flaggedSignals: [],
      isDemo: true,
    };
  }
  const ring = demoCache.network.rings.find((r) => r.entityIds.includes(id));
  const recentAmounts: number[] = [];
  for (let i = 0; i < 6; i++) {
    recentAmounts.push(Math.round(40 + Math.sin(i) * 60 + node.features.txnVolume / Math.max(1, node.features.txnCount)));
  }
  return {
    accountId: id,
    riskScore: node.risk,
    fraudProbability: node.risk,
    community: node.community,
    transactions: node.features.txnCount,
    connections: node.features.degree,
    band: bandFromRisk(node.risk),
    type: node.type,
    recentAmounts,
    flaggedSignals: ring ? ring.signals.slice(0, 3) : [],
    isDemo: true,
  };
}

function delay(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}
