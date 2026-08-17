# GraphNet Backend

FastAPI service providing the demo Graph Neural Network based fraud-ring detection API.

All data is **synthetic** and clearly labeled `is_demo=True` in every response.

## Run

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
cd app
uvicorn main:app --reload --port 8000
```

Open <http://localhost:8000/docs> for the interactive OpenAPI UI.

## Endpoints

| Method | Path                          | Description                               |
|--------|-------------------------------|-------------------------------------------|
| GET    | `/api/health`                 | Service healthcheck                       |
| GET    | `/api/network`                | Full demo graph (nodes, edges, rings)     |
| GET    | `/api/accounts/{id}`          | Per-account risk profile                  |
| GET    | `/api/fraud-rings`            | All detected fraud rings                  |
| GET    | `/api/fraud-rings/{id}`       | Single ring detail                        |
| GET    | `/api/analytics`              | Analytics payload (KPIs + charts)         |
| POST   | `/api/analyze`                | Run GNN forward pass on selected accounts |

## Architecture

```text
app/
├── api/         — FastAPI route definitions
├── graph/       — synthetic generator + NetworkX community detection
├── models/      — Pydantic schemas (mirror of frontend TS types)
├── services/    — GNN service (demo heuristic; replaceable with PyG model)
├── data/        — optional CSV generator
└── main.py      — app factory
```

## Replace the demo GNN with a real model

The demo path is `services/gnn_service.py::_gnn_forward`. It does one hop of
weighted neighbor aggregation as a stand-in for a learned message-passing
function. To swap in a real trained model:

1. Add `torch` + `torch-geometric` to `requirements.txt` (lines already commented).
2. Implement `services/gnn_service.py::load_model()` returning your trained
   `torch.nn.Module` (GAT / GraphSAGE / RGCN).
3. Replace `_gnn_forward`'s heuristic aggregation with an `out = model(x, edge_index)`
   call. The `node_id` ↔ embedding index mapping lives in the `cache.network`
   field.
4. Refresh `build_demo_network` / `build_analytics` to read risk scores from
   the model instead of the synthetic *seeded* risk_per_node.

The frontend contract does not change — the demo UI keeps working.

## Replacing the synthetic generator

`graph/generator.py::build_demo_network` is the single source of the demo data.
Replace it with a real loader (CSV → NetworkX graph → JSON via the same Pydantic
schemas) and the entire API + frontend continues to work.

## Synthetic CSV

To regenerate the synthetic `data/transactions.csv` (~10k+ rows, multiple fraud rings):

```bash
python -m backend.app.data.seed
```

This is optional — the live API does not currently read the CSV; it builds the
graph in-memory from the generator. The CSV is provided for offline analysis /
training notebooks.
