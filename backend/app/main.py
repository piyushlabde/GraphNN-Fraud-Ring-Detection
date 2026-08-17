"""GraphNet FastAPI app.

Run with:

    uvicorn app.main:app --reload --port 8000

Serves the demo graph + analytics on /api/*. The frontend dev server proxies
/api/* here; if unreachable it falls back to local demo data so the UI never
breaks.
"""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.routes import router


def create_app() -> FastAPI:
    app = FastAPI(
        title="GraphNet — Fraud Ring Detection API",
        version="1.0.0",
        description="Demo Graph Neural Network based fraud-ring detection API. All data is synthetic.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(router)
    return app


app = create_app()


@app.get("/")
def root() -> dict:
    return {"service": "graphnet", "version": "1.0.0", "docs": "/docs"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
