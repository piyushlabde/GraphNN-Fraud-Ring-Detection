# GraphNet — Graph Neural Network Based Fraud Ring Detection in Financial Networks

A research project and full-stack demo that visualizes how a **Graph Neural
Network (GNN)** analyzes a financial transaction network and identifies
coordinated fraud rings.

> **Every number in this app is synthetic.** All network data, risk scores,
> fraud-ring counts, and accuracy figures are generated locally for
> demonstration. Replace `backend/app/graph/generator.py` and
> `backend/app/services/gnn_service.py` with a real data loader and trained
> PyTorch Geometric model — the API and frontend need no changes.

---

## 1. Overview

Fraud rarely happens alone. Modern organized fraud is *relational* — it
spans coordinated relationships between accounts, devices, merchants, IP
addresses, and beneficiaries. Traditional transaction-level models analyze
each transfer in isolation, missing the network signal entirely. This project
demonstrates a graph-based alternative:

```
Financial Transaction Data
        ↓
Data Preprocessing
        ↓
Graph Construction          G = (V, E)
        ↓
Node & Edge Feature Engineering
        ↓
Graph Neural Network        (GraphSAGE / GAT backbone)
        ↓
Node / Edge Embeddings      (128-dim learned representation)
        ↓
Fraud Probability           (sigmoid readout per node)
        ↓
Community / Ring Detection   (Louvain on embedding space)
        ↓
Fraud Ring Visualization     (interactive 3D WebGL graph)
        ↓
Risk Analysis & Explanation  (per-node reasoning)
```

The web app communicates this pipeline cinematically and interactively:
full-screen 3D graph hero, scroll-driven storytelling, a live network
explorer with search and filters, fraud-ring detail panels, and a premium
analytics dashboard.

---

## 2. Features

### Frontend (React + Vite + TypeScript)

- **Apple-grade hero** with a live instanced WebGL financial network.
- **Scroll-driven storytelling** — sections reveal progressively, hero camera eases between states.
- **Live 3D network explorer** — orbit, zoom, pan, click nodes, search account IDs, filter by type and risk level.
- **Fraud ring detail panels** — risk meter, signal list, explainable-AI summary.
- **Analytics dashboard** — animated SVG charts (distribution, time series, histogram, donut).
- **Methodology section** — dataset, graph representation, GNN forward pass, threats-to-validity.
- **Reduced-motion + WebGL fallback** — the site stays usable on older devices and on `prefers-reduced-motion`.
- **Mobile-aware 3D** — particle counts and edge budgets scale down on phones.

### Backend (FastAPI + NetworkX)

- `GET /api/network` — full demo graph (nodes, edges, rings).
- `GET /api/accounts/{id}` — per-account risk profile.
- `GET /api/fraud-rings` / `/api/fraud-rings/{id}` — ring summaries + detail.
- `GET /api/analytics` — KPIs + chart data.
- `POST /api/analyze` — GNN forward pass over a list of account IDs.
- Synthetic transaction generator (`backend/app/data/seed.py`) — writes a 10,000+ row CSV with multiple fraud rings.
- Community detection via NetworkX Louvain (with greedy-modularity fallback).
- Plug-in GNN service stub — replace the heuristic aggregation with a trained PyG model.

---

## 3. Architecture

```
graphnet/
├── frontend/                 React + Vite + TS + Three.js + framer-motion
│   ├── src/
│   │   ├── components/       Button, Nav, RiskMeter, DemoBadge, SectionLabel
│   │   ├── sections/         Hero, Problem, WhyGNN, Construction, Pipeline,
│   │   │                     Model, FraudRings, LiveNetwork, Analytics,
│   │   │                     Methodology, Results, CTA, Footer
│   │   ├── three/            FinancialNetwork3D, NetworkCanvas, FallbackGraph
│   │   ├── charts/           DistributionBar, TimeSeries, Histogram, RiskDonut
│   │   ├── data/             types.ts, generator.ts (synthetic), demo.ts
│   │   ├── hooks/            useReducedMotion, useMediaQuery, useInView, useGraphData
│   │   ├── api/              client.ts (backend w/ local demo fallback)
│   │   ├── utils/            rng.ts, colors.ts
│   │   ├── styles/           globals.css (Tailwind + custom utilities)
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── public/
│
├── backend/                  FastAPI + NetworkX (+ optional PyG)
│   ├── app/
│   │   ├── api/              routes.py
│   │   ├── graph/            generator.py, community.py
│   │   ├── models/          schemas.py (Pydantic — mirror of TS types)
│   │   ├── services/        gnn_service.py, cache.py
│   │   ├── data/            seed.py (CSV generator)
│   │   └── main.py          app factory
│   ├── requirements.txt
│   └── README.md
│
├── data/
│   ├── transactions.csv     (generated — see §11 Installation)
│   └── .gitkeep
│
├── README.md                (you are here)
└── .gitignore
```

---

## 4. Technology Stack

### Frontend
- React 18 + Vite 5 + TypeScript 5
- Tailwind CSS 3 (custom dark palette)
- Three.js + @react-three/fiber + @react-three/drei (instanced WebGL)
- framer-motion (scroll & micro-interactions)
- lucide-react (icons)
- Hand-built SVG charts — no chart library so visuals match the Apple-research aesthetic

### Backend
- Python 3.11 + FastAPI + uvicorn
- NetworkX (graph analytics + community detection)
- NumPy + Pydantic v2
- Optional: PyTorch + PyTorch Geometric (drop-in replacement for the GNN service)

---

## 5. GNN Methodology

### 5.1 Dataset

Synthetic. Each transaction row contains:

```
transaction_id, sender_account, receiver_account, amount, timestamp,
merchant_id, device_id, ip_address, location, is_fraud
```

The generator plants 4 fraud rings, each with a shared device cluster,
shared IP cluster, abnormal burst timing, circular transfer chains, and ~600
ring-internal transactions per ring. Background legitimate traffic is ~7800
rows. Regenerate via `python -m backend.app.data.seed`.

### 5.2 Graph Representation

```python
G = (V, E)

V = {
    Customer Account,             # originator of funds
    Merchant,                     # seller of goods/service
    Device Fingerprint,           # phone / browser signature
    IP Address,                   # network origin
    Beneficiary                   # external receiver
}

E = {
    transaction,                  # account → merchant
    transfer,                     # account ↔ account
    shared_device,                # account ⟶ device (multi-account overlap)
    shared_ip,                    # account ⟶ IP (multi-account overlap)
    common_beneficiary            # account → beneficiary
}
```

Heterogeneous edges carry different aggregation weights during message passing.

### 5.3 Forward Pass

The demo GNN service (`backend/app/services/gnn_service.py::_gnn_forward`)
implements a 1-hop weighted aggregation as a stand-in for a learned message
function:

```
h_v^(0)   = x_v                       (node features)
h_v^(ℓ+1) = α · h_v^(ℓ) + (1 - α) · Σ_{u∈N(v)} w_vu · h_u^(ℓ) / Σ w_vu
p_v       = σ(h_v^(L))
```

Community detection (Louvain) clusters the post-GNN embedding space; high-risk
dense communities become fraud rings.

### 5.4 Replacing the Demo Model

The service is structured so a real trained PyTorch Geometric model drops in:

1. Add `torch`, `torch-geometric`, `scikit-learn` to `backend/requirements.txt` (lines already commented).
2. Implement `services/gnn_service.py::load_model()` returning a trained PyTorch `nn.Module`.
3. Replace `_gnn_forward`'s heuristic with `out = model(x, edge_index)` (the node-id → index map lives in `cache.network`).
4. Replace `graph/generator.py::build_demo_network`'s seeded risk with model scores
   loaded from a `.pt` checkpoint.

The Pydantic schemas and frontend TypeScript types are unchanged, so the only
visible difference to the UI is that `is_demo` switches from `true` to `false`
in API responses.

---

## 6. Frontend

### Run

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

The Vite dev server proxies `/api/*` to `http://localhost:8000` (the FastAPI
backend). If the backend isn't running, the API client silently falls back
to the in-memory demo cache — the UI continues to work fully, with a "Demo
Data" badge visible where appropriate.

### Build

```bash
npm run build    # outputs to frontend/dist/
npm run preview  # serves the production build locally
```

### Key Implementation Notes

- **Instancing**: nodes are a single `InstancedMesh` (spheres × N). Edges are
  a single `LineSegments` BufferGeometry. Both update via per-instance color
  and matrix — no per-frame allocations.
- **Performance**: particle count and edge budget scale on `(max-width: 768px),
  (pointer: coarse)`; framer-motion animations respect `prefers-reduced-motion`.
- **Fallback**: if WebGL fails (or the canvas errors), a static SVG projection
  of the graph replaces the 3D view (`three/FallbackGraph.tsx`).

---

## 7. Backend

### Run

```bash
cd backend
py -3.11 -m venv .venv
.venv\Scripts\activate         # Windows
source .venv/bin/activate       # macOS/Linux

pip install -r requirements.txt
cd app
uvicorn main:app --reload --port 8000
```

Visit <http://localhost:8000/docs> for the interactive OpenAPI UI.

---

## 8. API Endpoints

| Method | Path                          | Description                           |
|--------|-------------------------------|---------------------------------------|
| GET    | `/api/health`                 | Service healthcheck                   |
| GET    | `/api/network`                | Full demo graph                       |
| GET    | `/api/accounts/{id}`          | Per-account risk profile              |
| GET    | `/api/fraud-rings`            | All detected fraud rings              |
| GET    | `/api/fraud-rings/{id}`       | Single ring detail                    |
| GET    | `/api/analytics`              | Analytics payload                     |
| POST   | `/api/analyze`                | GNN forward pass on account list       |

`POST /api/analyze` body:

```json
{ "account_ids": ["ACC-10428", "ACC-10429"] }
```

Response:

```json
{
  "edgeCount": 10381,
  "isDemo": true,
  "results": [
    { "accountId": "ACC-10428", "riskScore": 0.94, "fraudProbability": 0.94, "ring": "RING-001" },
    { "accountId": "ACC-10429", "riskScore": 0.88, "fraudProbability": 0.88, "ring": "RING-001" }
  ]
}
```

---

## 9. Dataset

Run the generator to refresh `data/transactions.csv` (~10,320 rows):

```bash
python -m backend.app.data.seed
```

The CLI printout reports total row count and the fraction flagged as fraud
(~24% — high so the demo always shows multiple ring signals). The CSV is for
offline analysis / training notebooks; the live API builds its graph
in-memory from `graph/generator.py` so it doesn't need the CSV at runtime.

---

## 10. Fraud Ring Detection Pipeline

1. **Build network** — `generator.py::build_demo_network()` instantiates ~14 communities
   with 22 nodes each on a Fibonacci-sphere layout. Three communities are
   deliberately corrupted into fraud rings (circular transfers + shared
   devices + shared IPs + abnormal burst timing).
2. **Compute features** — per account: degree, txn count, txn volume, shared
   identifier count, cycle participation. Shared with the frontend so the
   3D view shows the same risk coloring the API reports.
3. **Forward pass** — `gnn_service.py::_gnn_forward` does one hop of weighted
   neighbor aggregation (proxy for a learned GNN layer). Replace with a real
   PyG model when training is done.
4. **Detect rings** — `graph/community.py::detect_rings` runs Louvain
   (greedy-modularity fallback) and flags communities with mean risk ≥ 0.55
   and ≥ 3 accounts as fraud rings.
5. **Surface** — frontend renders ring overlays in the 3D view and the
   detail panel shows the per-ring signal list and an explanation paragraph.

---

## 11. Installation

```bash
git clone <this-repo>
cd graphnet

# Backend
cd backend
py -3.11 -m venv .venv
.venv\Scripts\activate          # Windows
source .venv/bin/activate        # macOS/Linux
pip install -r requirements.txt
cd app
uvicorn main:app --reload --port 8000

# In another terminal — Frontend
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>.

(Refresh the synthetic CSV at any time with `python -m backend.app.data.seed`.)

---

## 12. Running the Frontend

```bash
cd frontend
npm install
npm run dev      # Vite dev server on :5173
npm run build    # Production build to dist/
npm run preview  # Serve production build on :4173
npm run lint     # TypeScript --noEmit
```

---

## 13. Running the Backend

```bash
cd backend
.venv\Scripts\activate          # Windows
source .venv/bin/activate        # macOS/Linux
cd app
uvicorn main:app --reload --port 8000
```

API docs at <http://localhost:8000/docs>.

---

## 14. How to Replace Demo Data with a Real Model

The whole project is structured around a single swappable boundary.

### 14.1 — Real Dataset

Replace `backend/app/graph/generator.py::build_demo_network` with a loader that
turns your labeled dataset into the same `NetworkPayload` Pydantic schema
(`backend/app/models/schemas.py`). The rest of the backend and frontend is
untouched.

### 14.2 — Real GNN

1. Uncomment `torch`, `torch-geometric`, `scikit-learn` lines in `backend/requirements.txt`.
2. Install: `pip install -r backend/requirements.txt`.
3. In `backend/app/services/gnn_service.py`:
   - Add `load_model()` returning your trained `torch.nn.Module`.
   - Rewrite `_gnn_forward` to call `model(x, edge_index)` — the existing cache holds the node-id → index mapping.
4. Optionally set `is_demo=False` on responses when running with a real model so the frontend's "Demo Data" badge stops showing.

### 14.3 — Real Community Detection

`backend/app/graph/community.py::detect_rings` already uses Louvain via
NetworkX. You can swap to any algorithm that returns a `List[List[str]]`
of cluster member ids.

---

## 15. Deployment

### 15.1 Frontend

`npm run build` produces a static SPA in `frontend/dist/`. Host on Vercel,
Netlify, Cloudflare Pages, or any static host. Set the API base URL via the
`VITE_API_BASE` env var if your backend lives at a different origin (currently
the client defaults to `/api`).

### 15.2 Backend

Run behind `uvicorn` (single worker) or `gunicorn -k uvicorn.workers.UvicornWorker`
for multi-worker production. Containerize with the provided sketch:

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY backend/ /app
RUN pip install --no-cache-dir -r requirements.txt
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 15.3 Cookies / CORS

`backend/app/main.py` allows `*` for demo. Tighten `allow_origins` to your
frontend domain in production.

---

## 16. Future Improvements

- Train a real GraphSAGE / GAT model on a labeled graph and serve it via the
  existing API contract.
- Replace the heuristic generator with a real anonymized transaction dataset
  (e.g., IEEE-CIS Fraud Kaggle dataset).
- Add temporal feature engineering — GNN-TGN (Temporal Graph Network) for
  streaming transaction edges.
- Live-stream new transactions into the 3D graph via WebSocket so the
  visualization updates in real time.
- Add edge-level explanation (GNNExplainer) so the UI can show *which* edges
  contributed to a node's risk score.
- Add user authentication + per-investigator ring bookmarking.

---

## 17. Screenshots

> Placeholder — drop images in `docs/screenshots/` and link from this section
> for the final presentation deck.

- `docs/screenshots/hero.png` — full-screen 3D hero.
- `docs/screenshots/live-network.png` — explorer with selected node detail.
- `docs/screenshots/fraud-ring.png` — ring detail panel with risk meter + signals.
- `docs/screenshots/analytics.png` — analytics dashboard with all charts.

---

## 18. Team / Project

- **Project**: Graph Neural Network Based Fraud Ring Detection in Financial Networks
- **Type**: College / university research project (CS / AI / ML track)
- **Status**: Demo builds — synthetic data, plug-in model backend, presentation-ready UI
- **License**: Educational use. Replace with your own license before public distribution.

---

## License

Distributed under the MIT License for educational/research purposes. All
dataset content is synthetic and free of privacy constraints.

OFF CAMPUS CODE - T45FXH
