// Core data types shared across the 3D graph, charts, and API client.

export type NodeType = "account" | "merchant" | "device" | "ip" | "beneficiary";
export type RiskBand = "normal" | "suspicious" | "high" | "fraud";
export type EdgeKind = "transaction" | "transfer" | "shared_device" | "shared_ip" | "common_beneficiary";

export interface GraphNode {
  id: string;
  type: NodeType;
  /** 3-space position — precomputed by the generator, used by InstancedMesh. */
  x: number;
  y: number;
  z: number;
  /** Community / cluster id. */
  community: string;
  /** Risk probability from GNN, 0..1. */
  risk: number;
  /** Derived from risk — UI band. */
  band: RiskBand;
  /** Per-node feature snapshot for the methodology panel. */
  features: {
    degree: number;
    txnCount: number;
    txnVolume: number;
    sharedIdentifiers: number;
    cycleParticipation: number;
    embedding: [number, number, number];
  };
  /** Optional display label for the search panel. */
  label?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  kind: EdgeKind;
  /** Thickness multiplier 0.3..1.5 — used for opacity & line scale. */
  weight: number;
  /** True for edges inside flagged fraud rings — drives colorization. */
  suspicious: boolean;
  /** For the animated transaction-flow shader pass. */
  phase: number;
}

export interface FraudRing {
  id: string;
  label: string;
  community: string;
  risk: number;
  band: RiskBand;
  accounts: number;
  transactions: number;
  sharedDevices: number;
  sharedIps: number;
  commonBeneficiaries: number;
  totalAmount: number;
  signals: string[];
  explanation: string;
  entityIds: string[];
}

export interface NetworkPayload {
  nodes: GraphNode[];
  edges: GraphEdge[];
  rings: FraudRing[];
  stats: {
    totalTransactions: number;
    accountsAnalyzed: number;
    suspiciousAccounts: number;
    fraudRings: number;
    highRiskTransactions: number;
    detectionAccuracy: number;
  };
  generatedAt: string;
  isDemo: boolean;
}

export interface AccountDetail {
  accountId: string;
  riskScore: number;
  fraudProbability: number;
  community: string;
  transactions: number;
  connections: number;
  band: RiskBand;
  type: NodeType;
  recentAmounts: number[];
  flaggedSignals: string[];
  isDemo: boolean;
}

export interface AnalyticsPayload {
  fraudProbabilityDistribution: { bucket: string; ratio: number }[];
  transactionVolume: { t: string; legitimate: number; suspicious: number }[];
  suspiciousActivity: { t: string; count: number }[];
  riskDistribution: { bucket: string; count: number }[];
  ringSizeDistribution: { size: number; count: number }[];
  graphDensity: number;
  avgDegree: number;
  detectionAccuracy: number;
  isDemo: boolean;
}
