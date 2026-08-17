"""Community detection.

When NetworkX is available we use Louvain (via the `networkx.community` API on
algorithms package) if present, otherwise fall back to greedy modularity
communities. The frontend already has its own per-node community assignment
synthesized in the generator; this module is what a *real* pipeline would use
to validate ring boundaries against the post-GNN embedding.
"""

from __future__ import annotations

from typing import Dict, List

import networkx as nx


def detect_rings(graph: nx.Graph, risk_by_node: Dict[str, float], theta: float = 0.55) -> List[List[str]]:
    """Return a list of suspicious communities — list of node ids each.

    A community is flagged as suspicious if its mean risk ≥ θ *and* it has
    at least 3 accounts (so we don't return trivial 2-account cliques).
    """
    try:
        from networkx.algorithms.community import louvain_communities
        comms = louvain_communities(graph, seed=1729)
    except Exception:
        try:
            from networkx.algorithms.community import greedy_modularity_communities
            comms = greedy_modularity_communities(graph)
        except Exception:
            comms = list(nx.connected_components(graph))

    rings: List[List[str]] = []
    for c in comms:
        members = list(c)
        if len(members) < 3:
            continue
        risks = [risk_by_node.get(m, 0.0) for m in members]
        if not risks:
            continue
        mean_risk = sum(risks) / len(risks)
        if mean_risk >= theta:
            rings.append(members)
    return rings
