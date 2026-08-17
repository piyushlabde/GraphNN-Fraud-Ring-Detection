"""In-process cache for the demo network — built once at app startup.

In production this would be a Redis cache or a small DuckDB snapshot. For
demo mode, holding the full graph in memory keeps every API call under ~5 ms.
"""

from __future__ import annotations

from typing import Optional

from ..models.schemas import AnalyticsPayload, NetworkPayload


class DemoCache:
    network: Optional[NetworkPayload] = None
    analytics: Optional[AnalyticsPayload] = None
    initialized: bool = False


cache = DemoCache()
