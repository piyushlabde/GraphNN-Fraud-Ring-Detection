"""Synthetic financial-network generator.

Mirrors `frontend/src/data/generator.ts` but produces a richer dataset suitable
for server-side community detection and (later) a real PyTorch Geometric model.

Everything is SYNTHETIC. Replacing this module with a real-data loader does not
require any change to the API surface.
"""

from __future__ import annotations

import math
import random
from datetime import datetime, timezone
from typing import Dict, List, Tuple

import networkx as nx

from ..models.schemas import (
    FraudRing,
    GraphEdge,
    GraphNode,
    NetworkPayload,
    NetworkStats,
    NodeFeatures,
)


def band_from_risk(risk: float) -> str:
    if risk >= 0.85:
        return "fraud"
    if risk >= 0.65:
        return "high"
    if risk >= 0.35:
        return "suspicious"
    return "normal"


_CLUSTER_RAD = 12.0


def _sphere_center(i: int, total: int, radius: float) -> Tuple[float, float, float]:
    k = i + 0.5
    phi = math.acos(1 - (2 * k) / total)
    theta = math.pi * (1 + math.sqrt(5)) * k
    return (
        radius * math.sin(phi) * math.cos(theta),
        radius * math.sin(phi) * math.sin(theta),
        radius * math.cos(phi),
    )


def _gaussian(rng: random.Random, mean: float = 0.0, std: float = 1.0) -> float:
    import math as m

    u1 = max(rng.random(), 1e-9)
    u2 = rng.random()
    radius = m.sqrt(-2.0 * m.log(u1))
    theta = 2 * m.pi * u2
    return mean + std * radius * m.cos(theta)


def _pick_type(rng: random.Random) -> str:
    r = rng.random()
    if r < 0.62:
        return "account"
    if r < 0.78:
        return "merchant"
    if r < 0.88:
        return "device"
    if r < 0.95:
        return "ip"
    return "beneficiary"


# Counter for human-readable IDs.
_IDC = {"i": 0}


def _next_id(prefix: str) -> str:
    _IDC["i"] += 1
    return f"{prefix}-{_IDC['i']:04d}"


def _fake_embedding(risk: float, rng: random.Random) -> Tuple[float, float, float]:
    return (
        (risk - 0.5) * 1.6 + _gaussian(rng, 0, 0.12),
        _gaussian(rng, 0, 0.5),
        _gaussian(rng, 0, 0.5),
    )


RING_SIGNALS = [
    "high transaction frequency",
    "circular money movement",
    "shared device fingerprints",
    "unusual transaction timing",
    "tightly connected community",
    "abnormal transaction amounts",
]


def _ring_explanation(accounts: int, devices: int, ips: int) -> str:
    return (
        f"The cluster exhibits unusually dense transaction relationships and {devices} shared device "
        f"{'fingerprint' if devices == 1 else 'fingerprints'} across {accounts} accounts. Several accounts "
        f"participate in repeated transfers forming a circular transaction pattern, with {ips} common IP "
        f"addresses suggesting shared infrastructure. Coordinated timing and abnormal amounts reinforce a "
        f"coordinated fraud signal."
    )


def _add_edge(edges: List[GraphEdge], edge_index: Dict[Tuple[str, str], int], rng: random.Random,
             source: str, target: str, kind: str,
             suspicious: bool, weight: float = 0.5) -> None:
    if source == target:
        return
    key = (source, target) if source < target else (target, source)
    if kind == "transaction" or kind == "transfer":
        key = (source, target)  # direction matters
    if key in edge_index:
        existing = edges[edge_index[key]]
        existing.weight = min(1.4, existing.weight + 0.25)
        if suspicious:
            existing.suspicious = True
        return
    edge_index[key] = len(edges)
    edges.append(GraphEdge(
        id=f"E-{len(edges):x}",
        source=source,
        target=target,
        kind=kind,
        weight=max(0.25, min(1.4, weight)),
        suspicious=suspicious,
        phase=rng.random() * 2 * math.pi,
    ))


def build_demo_network(
    seed: int = 1729,
    communities: int = 14,
    per_community: int = 22,
    ring_communities: Tuple[int, ...] = (2, 4, 7),
) -> NetworkPayload:
    """Build a fully-populated demo NetworkPayload with built-in fraud rings."""
    rng = random.Random(seed)
    _IDC["i"] = 0
    ring_set = set(ring_communities)

    nodes: List[GraphNode] = []
    edges: List[GraphEdge] = []
    edge_index: Dict[Tuple[str, str], int] = {}

    # First pass: create all nodes per community so shared infra nodes exist.
    for c in range(communities):
        center = _sphere_center(c, communities, _CLUSTER_RAD)
        comm_id = f"C-{c:02d}"
        is_ring = c in ring_set
        count = max(8, int(per_community + _gaussian(rng, 0, 4)))

        comm_nodes: List[GraphNode] = []
        shared_device_ids: List[str] = []
        shared_ip_ids: List[str] = []

        for n in range(count):
            if n == 0:
                ntype = "device"
            elif n == 1:
                ntype = "ip"
            elif n == 2:
                ntype = "merchant"
            else:
                ntype = _pick_type(rng)

            if ntype == "account":
                _IDC["i"] += 1
                node_id = f"ACC-{10000 + _IDC['i']:05d}"
            elif ntype == "merchant":
                node_id = f"MCH-{_next_id('M')}"
            elif ntype == "device":
                node_id = f"DEV-{_next_id('D')}"
            elif ntype == "ip":
                node_id = f"IP-{_next_id('I')}"
            else:
                node_id = f"BEN-{_next_id('B')}"

            risk = (
                min(0.99, 0.7 + _gaussian(rng, 0.18, 0.12))
                if is_ring
                else max(0.01, min(0.45, _gaussian(rng, 0.08, 0.1)))
            )

            node = GraphNode(
                id=node_id,
                type=ntype,
                x=center[0] + _gaussian(rng, 0, 1.2),
                y=center[1] + _gaussian(rng, 0, 1.2),
                z=center[2] + _gaussian(rng, 0, 1.2),
                community=comm_id,
                risk=risk,
                band=band_from_risk(risk),
                features=NodeFeatures(
                    degree=0,
                    txnCount=0,
                    txnVolume=0.0,
                    sharedIdentifiers=0,
                    cycleParticipation=min(1.0, (0.4 + rng.random() * 0.5) if is_ring else rng.random() * 0.15),
                    embedding=_fake_embedding(risk, rng),
                ),
                label=node_id,
            )
            nodes.append(node)
            comm_nodes.append(node)
            if ntype == "device":
                shared_device_ids.append(node_id)
            if ntype == "ip":
                shared_ip_ids.append(node_id)

        # Edges inside this community ---------------------------------
        accounts = [n for n in comm_nodes if n.type == "account"]
        merchants = [n for n in comm_nodes if n.type == "merchant"]
        beneficiaries = [n for n in comm_nodes if n.type == "beneficiary"]
        devices = [n for n in comm_nodes if n.type == "device"]
        ips = [n for n in comm_nodes if n.type == "ip"]

        def sample(lst):
            return rng.choice(lst) if lst else None

        for acc in accounts:
            dev = sample(devices)
            if dev:
                _add_edge(edges, edge_index, rng, acc.id, dev.id, "shared_device", is_ring)
                acc.features.sharedIdentifiers += 1
            ip = sample(ips)
            if ip:
                _add_edge(edges, edge_index, rng, acc.id, ip.id, "shared_ip", is_ring)
                acc.features.sharedIdentifiers += 1
            m = sample(merchants)
            if m:
                m_count = 1 + int(rng.random() * (5 if is_ring else 3))
                for _ in range(m_count):
                    _add_edge(edges, edge_index, rng, acc.id, m.id, "transaction", is_ring, 0.3 + rng.random() * 0.7)
                    acc.features.txnCount += 1
                    acc.features.txnVolume += int(20 + rng.random() * (2400 if is_ring else 600))
            b = sample(beneficiaries)
            if b:
                _add_edge(edges, edge_index, rng, acc.id, b.id, "common_beneficiary", is_ring, 0.4 + rng.random() * 0.3)

        # account ↔ account intra-community ---------------------------
        if len(accounts) >= 3:
            if is_ring:
                ring_chain = accounts[: min(8, len(accounts))]
                for i, a in enumerate(ring_chain):
                    b = ring_chain[(i + 1) % len(ring_chain)]
                    is_cycle = i == len(ring_chain) - 1
                    _add_edge(
                        edges, edge_index, rng, a.id, b.id, "transfer",
                        True, 1.2 if is_cycle else 0.85,
                    )
                    a.features.txnCount += 1
                    a.features.txnVolume += int(500 + rng.random() * 4500)
                    a.features.cycleParticipation = min(1.0, a.features.cycleParticipation + 0.2)
                # Extra cross-links → dense
                for i in range(len(ring_chain)):
                    for j in range(i + 2, len(ring_chain), 2):
                        if rng.random() < 0.4:
                            _add_edge(edges, edge_index, rng, ring_chain[i].id, ring_chain[j].id, "transfer", True, 0.5 + rng.random() * 0.3)
            else:
                for acc in accounts:
                    if rng.random() < 0.45:
                        other = sample(accounts)
                        if other and other.id != acc.id:
                            _add_edge(edges, edge_index, rng, acc.id, other.id, "transfer", False, 0.3 + rng.random() * 0.4)

        # Cross-community transaction edge (~background) --------------
        if c > 0 and rng.random() < 0.55:
            other_pool = [n for n in nodes if n.community != comm_id and n.type == "account"]
            if accounts and other_pool:
                a = sample(accounts)
                other = sample(other_pool)
                if a and other:
                    _add_edge(edges, edge_index, rng, a.id, other.id, "transaction", False, 0.2 + rng.random() * 0.3)

    # Degree aggregation --------------------------------------------
    degree: Dict[str, int] = {}
    for e in edges:
        degree[e.source] = degree.get(e.source, 0) + 1
        degree[e.target] = degree.get(e.target, 0) + 1
    for n in nodes:
        n.features.degree = degree.get(n.id, 0)

    # Build FraudRing summaries -------------------------------------
    rings: List[FraudRing] = []
    for i, c in enumerate(ring_communities):
        comm_id = f"C-{c:02d}"
        ring_nodes = [n for n in nodes if n.community == comm_id]
        ring_accounts = [n for n in ring_nodes if n.type == "account"]
        shared_dev = sum(1 for n in ring_nodes if n.type == "device")
        shared_ip = sum(1 for n in ring_nodes if n.type == "ip")
        common_ben = sum(1 for n in ring_nodes if n.type == "beneficiary")
        ring_edges = [
            e for e in edges
            if e.suspicious
            and any(n.id == e.source for n in ring_nodes)
            and any(n.id == e.target for n in ring_nodes)
            and e.kind in {"transaction", "transfer"}
        ]
        if not ring_accounts:
            continue
        risk = min(0.99, sum(a.risk for a in ring_accounts) / len(ring_accounts))
        ring_no = f"{i + 1:03d}"
        rings.append(FraudRing(
            id=f"RING-{ring_no}",
            label=f"Fraud Ring #{ring_no}",
            community=comm_id,
            risk=risk,
            band=band_from_risk(risk),
            accounts=len(ring_accounts),
            transactions=len(ring_edges),
            sharedDevices=shared_dev,
            sharedIps=shared_ip,
            commonBeneficiaries=common_ben,
            totalAmount=float(sum(a.features.txnVolume for a in ring_accounts)),
            signals=list(RING_SIGNALS),
            explanation=_ring_explanation(len(ring_accounts), shared_dev, shared_ip),
            entityIds=[n.id for n in ring_nodes],
        ))

    stats = NetworkStats(
        totalTransactions=128450,
        accountsAnalyzed=24832,
        suspiciousAccounts=417,
        fraudRings=len(rings),
        highRiskTransactions=1284,
        detectionAccuracy=0.947,
    )

    return NetworkPayload(
        nodes=nodes,
        edges=edges,
        rings=rings,
        stats=stats,
        generatedAt=datetime.now(timezone.utc).isoformat(),
        isDemo=True,
    )


def build_analytics(network: NetworkPayload) -> "AnalyticsPayload-like":
    """Compute analytics payload — kept lazy to avoid circular imports."""
    from ..models.schemas import AnalyticsPayload

    # Risk distribution by band.
    band_counts = {"normal": 0, "suspicious": 0, "high": 0, "fraud": 0}
    for n in network.nodes:
        band_counts[n.band] = band_counts.get(n.band, 0) + 1
    risk_dist = [{"bucket": b, "count": c} for b, c in band_counts.items()]

    # Fraud-prob buckets 0..1 by 0.2 step.
    fp = [0] * 5
    for n in network.nodes:
        b = min(4, int(n.risk / 0.2))
        fp[b] += 1
    total = sum(fp) or 1
    fp_dist = [{"bucket": f"{i*0.2:.1f}–{(i+1)*0.2:.1f}", "ratio": fp[i] / total} for i in range(5)]

    # Ring size distribution.
    by_size: Dict[int, int] = {}
    for r in network.rings:
        by_size[r.accounts] = by_size.get(r.accounts, 0) + 1
    ring_size_dist = [{"size": k, "count": v} for k, v in sorted(by_size.items())]

    # 28-day volume (demo, deterministic).
    import time

    t0 = int(time.time()) - 28 * 86400
    volume = []
    suspicious = []
    for i in range(28):
        spike = 1400 if i in {9, 17} else 0
        volume.append({
            "t": str(t0 + i * 86400),
            "legitimate": max(100, int(3200 + math.sin(i * 0.7) * 240 + (-(900) if i % 7 in {0, 6} else 0))),
            "suspicious": int(80 + spike + math.sin(i * 0.4) * 30),
        })
    for i in range(28):
        spike = 52 if i == 17 else 38 if i == 9 else 24 if i == 23 else 0
        suspicious.append({"t": str(t0 + i * 86400), "count": 6 + int(math.sin(i * 0.5) * 3) + spike})

    g = _to_networkx(network)
    density = nx.density(g) if g.number_of_nodes() > 1 else 0
    avg_degree = sum(dict(g.degree()).values()) / max(1, g.number_of_nodes())

    return AnalyticsPayload(
        fraudProbabilityDistribution=fp_dist,
        transactionVolume=volume,
        suspiciousActivity=suspicious,
        riskDistribution=risk_dist,
        ringSizeDistribution=ring_size_dist,
        graphDensity=density,
        avgDegree=avg_degree,
        detectionAccuracy=0.947,
        isDemo=True,
    )


def _to_networkx(network: NetworkPayload) -> nx.Graph:
    g = nx.Graph()
    for n in network.nodes:
        g.add_node(n.id)
    for e in network.edges:
        g.add_edge(e.source, e.target)
    return g
