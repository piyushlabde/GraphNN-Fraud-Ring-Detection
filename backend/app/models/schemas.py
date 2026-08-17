"""Pydantic schemas exposed by the FastAPI service.

These mirror the TypeScript interfaces in `frontend/src/data/types.ts` so the
UI typing round-trips cleanly through the API contract. Any change here should
be applied to the frontend types file as well.
"""

from __future__ import annotations

from typing import List, Optional, Tuple

from pydantic import BaseModel, Field


class NodeFeatures(BaseModel):
    degree: int = 0
    txnCount: int = 0
    txnVolume: float = 0.0
    sharedIdentifiers: int = 0
    cycleParticipation: float = 0.0
    embedding: Tuple[float, float, float] = (0.0, 0.0, 0.0)


class GraphNode(BaseModel):
    id: str
    type: str  # account | merchant | device | ip | beneficiary
    x: float
    y: float
    z: float
    community: str
    risk: float = 0.0
    band: str = "normal"
    features: NodeFeatures = Field(default_factory=NodeFeatures)
    label: Optional[str] = None


class GraphEdge(BaseModel):
    id: str
    source: str
    target: str
    kind: str  # transaction | transfer | shared_device | shared_ip | common_beneficiary
    weight: float = 0.5
    suspicious: bool = False
    phase: float = 0.0


class FraudRing(BaseModel):
    id: str
    label: str
    community: str
    risk: float
    band: str
    accounts: int
    transactions: int
    sharedDevices: int
    sharedIps: int
    commonBeneficiaries: int
    totalAmount: float
    signals: List[str]
    explanation: str
    entityIds: List[str]


class NetworkStats(BaseModel):
    totalTransactions: int
    accountsAnalyzed: int
    suspiciousAccounts: int
    fraudRings: int
    highRiskTransactions: int
    detectionAccuracy: float


class NetworkPayload(BaseModel):
    nodes: List[GraphNode]
    edges: List[GraphEdge]
    rings: List[FraudRing]
    stats: NetworkStats
    generatedAt: str
    isDemo: bool = True


class AccountDetail(BaseModel):
    accountId: str
    riskScore: float
    fraudProbability: float
    community: str
    transactions: int
    connections: int
    band: str
    type: str
    recentAmounts: List[float]
    flaggedSignals: List[str]
    isDemo: bool = True


class RingSummary(BaseModel):
    id: str
    label: str
    risk: float
    band: str
    accounts: int
    transactions: int


class AnalyzeRequest(BaseModel):
    account_ids: List[str] = Field(default_factory=list)


class AnalyzeResult(BaseModel):
    accountId: str
    riskScore: float
    fraudProbability: float
    ring: Optional[str] = None


class AnalyzeResponse(BaseModel):
    edgeCount: int
    isDemo: bool = True
    results: List[AnalyzeResult]


class AnalyticsPayload(BaseModel):
    fraudProbabilityDistribution: List[dict] = []
    transactionVolume: List[dict] = []
    suspiciousActivity: List[dict] = []
    riskDistribution: List[dict] = []
    ringSizeDistribution: List[dict] = []
    graphDensity: float
    avgDegree: float
    detectionAccuracy: float
    isDemo: bool = True
