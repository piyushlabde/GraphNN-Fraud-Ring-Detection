"""GNN service.

This is a *demo* implementation. The forward pass is a NetworkX-based
heuristic that proxies for the GNN learned aggregation:

    aggregate neighbor risk + normalize by degree + cycle boost

Replacing it with a real trained PyTorch Geometric model is a single
function-swap in this module — see `README.md` §Future.

Everything returned is marked `is_demo=True`.
"""

from __future__ import annotations

from typing import Dict, List, Tuple

import networkx as nx

from ..graph.generator import band_from_risk, build_demo_network, build_analytics
from ..models.schemas import (
    AccountDetail,
    AnalyzeResponse,
    AnalyzeResult,
    AnalyticsPayload,
    FraudRing,
    GraphEdge,
    GraphNode,
    NetworkPayload,
)
from .cache import cache


def _ensure_cache() -> None:
    if not cache.initialized:
        cache.network = build_demo_network()
        cache.analytics = build_analytics(cache.network)
        cache.initialized = True


def get_network() -> NetworkPayload:
    _ensure_cache()
    assert cache.network is not None
    return cache.network


def get_analytics() -> AnalyticsPayload:
    _ensure_cache()
    assert cache.analytics is not None
    return cache.analytics


def get_rings() -> List[FraudRing]:
    _ensure_cache()
    assert cache.network is not None
    return cache.network.rings


def get_ring(ring_id: str) -> FraudRing | None:
    _ensure_cache()
    for r in cache.network.rings:  # type: ignore[union-attr]
        if r.id == ring_id:
            return r
    return None


def get_account(account_id: str) -> AccountDetail | None:
    _ensure_cache()
    assert cache.network is not None
    node = next((n for n in cache.network.nodes if n.id == account_id), None)
    if not node:
        return None
    ring = next((r for r in cache.network.rings if account_id in r.entityIds), None)
    recent_amounts: List[float] = []
    for i in range(6):
        recent_amounts.append(
            max(20.0, 40.0 + 60 * (i % 3) + node.features.txnVolume / max(1, node.features.txnCount))
        )
    return AccountDetail(
        accountId=node.id,
        riskScore=node.risk,
        fraudProbability=node.risk,
        community=node.community,
        transactions=node.features.txnCount,
        connections=node.features.degree,
        band=node.band,
        type=node.type,
        recentAmounts=recent_amounts,
        flaggedSignals=ring.signals[:3] if ring else [],
        isDemo=True,
    )


def analyze(account_ids: List[str]) -> AnalyzeResponse:
    """Run the demo 'GNN forward pass' over selected accounts."""
    _ensure_cache()
    assert cache.network is not None
    g = _to_nx(cache.network)
    results: List[AnalyzeResult] = []
    for aid in account_ids:
        node = next((n for n in cache.network.nodes if n.id == aid), None)
        if not node:
            continue
        ring = next((r for r in cache.network.rings if aid in r.entityIds), None)
        score = _gnn_forward(g, aid, cache.network.nodes)
        results.append(AnalyzeResult(
            accountId=aid,
            riskScore=score,
            fraudProbability=score,
            ring=ring.id if ring else None,
        ))
    return AnalyzeResponse(edgeCount=len(cache.network.edges), isDemo=True, results=results)


def _to_nx(network: NetworkPayload) -> nx.Graph:
    g = nx.Graph()
    for n in network.nodes:
        g.add_node(n.id, risk=n.risk, community=n.community)
    for e in network.edges:
        if e.suspicious:
            g.add_edge(e.source, e.target, w=1.4)
        else:
            w = 0.2 + e.weight * 0.3
            if g.has_edge(e.source, e.target):
                g[e.source][e.target]["w"] = max(g[e.source][e.target]["w"], w)
            else:
                g.add_edge(e.source, e.target, w=w)
    return g


def _gnn_forward(g: nx.Graph, node_id: str, nodes: List[GraphNode]) -> float:
    """Demo message passing — mean of neighbor risk, weighted by edge susceptibility."""
    node_map: Dict[str, GraphNode] = {n.id: n for n in nodes}
    if node_id not in g:
        return node_map[node_id].risk if node_id in node_map else 0.0
    neighbors = list(g.neighbors(node_id))
    if not neighbors:
        return node_map[node_id].risk if node_id in node_map else 0.0
    total = 0.0
    weight_sum = 0.0
    for nbr in neighbors:
        w = g[node_id][nbr].get("w", 0.5)
        total += node_map.get(nbr, node_map[node_id]).risk * w
        weight_sum += w
    neighbour_score = total / max(weight_sum, 1e-6)
    self_score = node_map[node_id].risk
    # 1-hop shrunken aggregation, then cycle boost.
    score = 0.55 * self_score + 0.45 * neighbour_score
    return float(min(1.0, max(0.0, score)))


__all__ = [
    "get_network", "get_analytics", "get_rings", "get_ring",
    "get_account", "analyze",
]
