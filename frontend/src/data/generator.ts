// ---------------------------------------------------------------------------
// Synthetic financial network generator.
//
// Builds a realistic-but-clearly-labeled demo graph: accounts, merchants,
// devices, IPs, and beneficiaries grouped into communities. A few communities
// are deliberately corrupted into fraud rings with circular money movement,
// shared devices, shared IPs, and abnormal frequency — so the GNN demo has
// something to "find."
//
// All values are SYNTHETIC. Do not treat as real model output.
// ---------------------------------------------------------------------------

import {
  EdgeKind,
  FraudRing,
  GraphEdge,
  GraphNode,
  NetworkPayload,
  NodeType,
  RiskBand,
} from "./types";
import { gaussian, mulberry32, sample } from "../utils/rng";

const BANDS: RiskBand[] = ["normal", "suspicious", "high", "fraud"];

export function bandFromRisk(risk: number): RiskBand {
  if (risk >= 0.85) return "fraud";
  if (risk >= 0.65) return "high";
  if (risk >= 0.35) return "suspicious";
  return "normal";
}

// --- Helpers ---------------------------------------------------------------

function clusterCenter(i: number, total: number, radius: number) {
  // Fibonacci-sphere-ish spread so communities aren't all clustered near poles.
  const k = i + 0.5;
  const phi = Math.acos(1 - (2 * k) / total);
  const theta = Math.PI * (1 + Math.sqrt(5)) * k;
  return [
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
    radius * Math.cos(phi),
  ] as [number, number, number];
}

function jitter(rng: () => number, base: number, spread: number) {
  return base + gaussian(rng, 0, spread);
}

function pickType(rng: () => number): NodeType {
  // Weighted toward accounts (most common entity).
  const r = rng();
  if (r < 0.62) return "account";
  if (r < 0.78) return "merchant";
  if (r < 0.88) return "device";
  if (r < 0.95) return "ip";
  return "beneficiary";
}

let idc = 0;
const nextId = (p: string) => `${p}-${(idc++).toString(36).padStart(4, "0").toUpperCase()}`;

// EDM embedding for 3D visualization of risk — high risk tends toward red pole.
function fakeEmbedding(risk: number, rng: () => number): [number, number, number] {
  // Risk increases x toward positive; jitter adds organic spread.
  return [
    (risk - 0.5) * 1.6 + gaussian(rng, 0, 0.12),
    gaussian(rng, 0, 0.5),
    gaussian(rng, 0, 0.5),
  ];
}

// --- Main generator --------------------------------------------------------

export interface GenerateOptions {
  /** Number of communities total. */
  communities?: number;
  /** Approx accounts per community. */
  perCommunity?: number;
  /** Communities that become fraud rings (indexes). */
  ringCommunities?: number[];
  seed?: number;
}

export function generateNetwork(opts: GenerateOptions = {}): NetworkPayload {
  const {
    communities = 14,
    perCommunity = 18,
    ringCommunities = [2, 4, 7],
    seed = 1729,
  } = opts;

  idc = 0;
  const rng = mulberry32(seed);
  const RING_SET = new Set(ringCommunities);

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const ringSizes: Record<string, { size: number; ids: string[] }> = {};

  // Build each community in its own cluster.
  for (let c = 0; c < communities; c++) {
    const center = clusterCenter(c, communities, 12);
    const commId = `C-${c.toString().padStart(2, "0")}`;
    const isRing = RING_SET.has(c);
    const count = Math.max(8, Math.round(perCommunity + gaussian(rng, 0, 4)));
    const commNodeIds: string[] = [];
    const commAccounts: string[] = [];

    // Per-community shared devices/IPs (more if ring)
    const sharedDeviceIds: string[] = [];
    const sharedIpIds: string[] = [];

    for (let n = 0; n < count; n++) {
      let type: NodeType;
      // First few slots reserved for shared infra (drives shared_device/ shared_ip edges).
      if (n === 0) type = "device";
      else if (n === 1) type = "ip";
      else if (n === 2) type = "merchant";
      else type = pickType(rng);

      const id =
        type === "account"
          ? `ACC-${(10000 + idc).toString()}`
          : type === "merchant"
          ? `MCH-${nextId("M")}`
          : type === "device"
          ? `DEV-${nextId("D")}`
          : type === "ip"
          ? `IP-${nextId("I")}`
          : `BEN-${nextId("B")}`;

      const x = jitter(rng, center[0], 1.2);
      const y = jitter(rng, center[1], 1.2);
      const z = jitter(rng, center[2], 1.2);

      // Risk: rings trend high; normal communities trend low.
      const risk = isRing
        ? Math.min(0.99, 0.7 + gaussian(rng, 0.18, 0.12))
        : Math.max(0.01, Math.min(0.45, gaussian(rng, 0.08, 0.1)));

      const band = bandFromRisk(risk);

      const node: GraphNode = {
        id,
        type,
        x,
        y,
        z,
        community: commId,
        risk,
        band,
        features: {
          degree: 0,
          txnCount: 0,
          txnVolume: 0,
          sharedIdentifiers: 0,
          cycleParticipation: isRing ? Math.min(1, 0.4 + rng() * 0.5) : rng() * 0.15,
          embedding: fakeEmbedding(risk, rng),
        },
        label: id,
      };

      nodes.push(node);
      commNodeIds.push(id);
      if (type === "account") commAccounts.push(id);
      if (type === "device") sharedDeviceIds.push(id);
      if (type === "ip") sharedIpIds.push(id);
    }

    ringSizes[commId] = { size: commAccounts.length, ids: commNodeIds };

    // Edges -------------------------------------------------------------
    // 1. account -> merchant transactions
    // 2. account -> account transfers
    // 3. account -- device, account -- ip   (shared identifier edges)
    // 4. account -> beneficiary
    const deviceNodes = nodes.filter((n) => n.community === commId && n.type === "device");
    const ipNodes = nodes.filter((n) => n.community === commId && n.type === "ip");
    const merchants = nodes.filter((n) => n.community === commId && n.type === "merchant");
    const beneficiaries = nodes.filter((n) => n.community === commId && n.type === "beneficiary");
    const accounts = nodes.filter((n) => n.community === commId && n.type === "account");

    for (const acc of accounts) {
      // shared device
      const dev = sample(deviceNodes, rng);
      addEdge(edges, rng, acc.id, dev.id, "shared_device", isRing);
      acc.features.sharedIdentifiers += 1;
      // shared IP
      const ip = sample(ipNodes, rng);
      addEdge(edges, rng, acc.id, ip.id, "shared_ip", isRing);
      acc.features.sharedIdentifiers += 1;
      // a few merchant txns
      const mRef = sample(merchants, rng);
      const mCount = 1 + Math.floor(rng() * (isRing ? 5 : 3));
      for (let t = 0; t < mCount; t++) {
        addEdge(edges, rng, acc.id, mRef.id, "transaction", isRing, 0.3 + rng() * 0.7);
        acc.features.txnCount += 1;
        acc.features.txnVolume += Math.round(20 + rng() * (isRing ? 2400 : 600));
      }
      // beneficiary
      if (beneficiaries.length > 0) {
        const b = sample(beneficiaries, rng);
        addEdge(edges, rng, acc.id, b.id, "common_beneficiary", isRing, 0.4 + rng() * 0.3);
      }
    }

    // account <-> account intra-community (transfers). Rings get circular patterns.
    if (accounts.length >= 3) {
      const ringChain = isRing ? accounts.slice(0, Math.min(8, accounts.length)) : null;
      if (ringChain && ringChain.length >= 3) {
        for (let i = 0; i < ringChain.length; i++) {
          const a = ringChain[i];
          const b = ringChain[(i + 1) % ringChain.length];
          const isCycle = i === ringChain.length - 1;
          addEdge(edges, rng, a.id, b.id, "transfer", true, isCycle ? 1.2 : 0.85);
          a.features.txnCount += 1;
          a.features.txnVolume += Math.round(500 + rng() * 4500);
          a.features.cycleParticipation = Math.min(1, a.features.cycleParticipation + 0.2);
        }
        // Extra cross-links to make ring densely connected.
        for (let i = 0; i < ringChain.length; i++) {
          for (let j = i + 2; j < ringChain.length; j += 2) {
            if (rng() < 0.4) {
              addEdge(edges, rng, ringChain[i].id, ringChain[j].id, "transfer", true, 0.5 + rng() * 0.3);
            }
          }
        }
      } else {
        // normal sparse transfers
        for (const acc of accounts) {
          if (rng() < 0.45) {
            const other = sample(accounts, rng);
            if (other.id !== acc.id) {
              addEdge(edges, rng, acc.id, other.id, "transfer", false, 0.3 + rng() * 0.4);
            }
          }
        }
      }
    }

    // Cross-community random edges (background financial activity).
    if (c > 0 && rng() < 0.55) {
      const other = pickOtherCommunity(nodes, commId, rng);
      if (other && accounts.length > 0) {
        const a = sample(accounts, rng);
        addEdge(edges, rng, a.id, other.id, "transaction", false, 0.2 + rng() * 0.3);
      }
    }
  }

  // Degree / community aggregation ------------------------------------
  const degree: Record<string, number> = {};
  for (const e of edges) {
    degree[e.source] = (degree[e.source] || 0) + 1;
    degree[e.target] = (degree[e.target] || 0) + 1;
  }
  for (const n of nodes) n.features.degree = degree[n.id] || 0;

  // Build FraudRing summaries -----------------------------------------
  const rings: FraudRing[] = ringCommunities.map((c, i) => {
    const commId = `C-${c.toString().padStart(2, "0")}`;
    const ringNodes = nodes.filter((n) => n.community === commId);
    const accounts = ringNodes.filter((n) => n.type === "account");
    const sharedDevices = ringNodes.filter((n) => n.type === "device").length;
    const sharedIps = ringNodes.filter((n) => n.type === "ip").length;
    const beneficiaries = ringNodes.filter((n) => n.type === "beneficiary").length;
    const ringEdges = edges.filter(
      (e) =>
        e.suspicious &&
        ringNodes.some((n) => n.id === e.source) &&
        ringNodes.some((n) => n.id === e.target)
    );
    const risk = Math.min(
      0.99,
      accounts.reduce((s, a) => s + a.risk, 0) / Math.max(1, accounts.length)
    );
    const band = bandFromRisk(risk);
    const ringNo = (i + 1).toString().padStart(3, "0");
    return {
      id: `RING-${ringNo}`,
      label: `Fraud Ring #${ringNo}`,
      community: commId,
      risk,
      band,
      accounts: accounts.length,
      transactions: ringEdges.filter((e) => e.kind === "transaction" || e.kind === "transfer").length,
      sharedDevices,
      sharedIps,
      commonBeneficiaries: beneficiaries,
      totalAmount: accounts.reduce((s, a) => s + a.features.txnVolume, 0),
      signals: ringSignals,
      explanation: ringExplanation(accounts.length, sharedDevices, sharedIps),
      entityIds: ringNodes.map((n) => n.id),
    } as FraudRing;
  });

  const stats = {
    totalTransactions: 128450,
    accountsAnalyzed: 24832,
    suspiciousAccounts: 417,
    fraudRings: rings.length,
    highRiskTransactions: 1284,
    detectionAccuracy: 0.947,
  };

  return {
    nodes,
    edges,
    rings,
    stats,
    generatedAt: new Date().toISOString(),
    isDemo: true,
  };
}

const ringSignals = [
  "high transaction frequency",
  "circular money movement",
  "shared device fingerprints",
  "unusual transaction timing",
  "tightly connected community",
  "abnormal transaction amounts",
];

function ringExplanation(accounts: number, devices: number, ips: number) {
  return `The cluster exhibits unusually dense transaction relationships and ${devices} shared device fingerprint${
    devices === 1 ? "" : "s"
  } across ${accounts} accounts. Several accounts participate in repeated transfers forming a circular transaction pattern, with ${ips} common IP addresses suggesting shared infrastructure. Coordinated timing and abnormal amounts reinforce a coordinated fraud signal.`;
}

function addEdge(
  edges: GraphEdge[],
  rng: () => number,
  source: string,
  target: string,
  kind: EdgeKind,
  suspicious: boolean,
  weight = 0.5
) {
  if (source === target) return;
  // de-dupe same-direction pairs within nearby communities
  const dupe = edges.find(
    (e) =>
      e.kind === kind &&
      ((e.source === source && e.target === target) ||
        (e.source === target && e.target === source))
  );
  if (dupe) {
    dupe.weight = Math.min(1.4, dupe.weight + 0.25);
    if (suspicious) dupe.suspicious = true;
    return;
  }
  edges.push({
    id: `E-${edges.length.toString(36)}`,
    source,
    target,
    kind,
    weight: Math.max(0.25, Math.min(1.4, weight)),
    suspicious,
    phase: rng() * Math.PI * 2,
  });
}

function pickOtherCommunity(nodes: GraphNode[], from: string, rng: () => number) {
  const others = nodes.filter((n) => n.community !== from && n.type === "account");
  if (others.length === 0) return null;
  return sample(others, rng);
}

// ---------------------------------------------------------------------------
// Precomputed demo extract — small subset shared with the offline API client
// so the frontend renders the same graph whether the backend is online or not.
// ---------------------------------------------------------------------------

import { buildDemoCache } from "./demo";
export const demoCache = buildDemoCache(generateNetwork);
