"""API routes.

GET  /api/network        — full demo graph
GET  /api/accounts/{id}  — per-account detail
GET  /api/fraud-rings    — list of detected rings
GET  /api/fraud-rings/{id} — single ring
GET  /api/analytics      — analytics payload
POST /api/analyze        — run GNN forward pass on selected accounts
"""

from __future__ import annotations

from fastapi import APIRouter, HTTPException

from ..models.schemas import (
    AccountDetail,
    AnalyzeRequest,
    AnalyzeResponse,
    AnalyticsPayload,
    FraudRing,
    NetworkPayload,
)
from ..services.gnn_service import (
    analyze, get_account, get_analytics, get_network, get_ring, get_rings,
)


router = APIRouter(prefix="/api", tags=["graphnet"])


@router.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "graphnet", "mode": "demo"}


@router.get("/network", response_model=NetworkPayload)
def network() -> NetworkPayload:
    return get_network()


@router.get("/accounts/{account_id}", response_model=AccountDetail)
def account(account_id: str) -> AccountDetail:
    detail = get_account(account_id)
    if not detail:
        raise HTTPException(404, f"account {account_id} not found")
    return detail


@router.get("/fraud-rings", response_model=list[FraudRing])
def rings() -> list[FraudRing]:
    return get_rings()


@router.get("/fraud-rings/{ring_id}", response_model=FraudRing)
def ring(ring_id: str) -> FraudRing:
    r = get_ring(ring_id)
    if not r:
        raise HTTPException(404, f"ring {ring_id} not found")
    return r


@router.get("/analytics", response_model=AnalyticsPayload)
def analytics() -> AnalyticsPayload:
    return get_analytics()


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze_route(req: AnalyzeRequest) -> AnalyzeResponse:
    return analyze(req.account_ids)
