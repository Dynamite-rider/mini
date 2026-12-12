# Vero — Sovereign Recruitment Inversion Engine

Local-first competency gap analysis, semantic GCC role matching, and AST-based code verification for engineering candidates (aligned with **UN SDG Targets 8.6 & 4.4**).

---

## Architecture

```mermaid
flowchart LR
    UI["React 19 + Vite UI<br/>(:3000)"] -->|"REST /api/*"| GW["Express Proxy<br/>(server.ts)"]
    GW -->|"HTTP Proxy"| NLP["Flask Microservice<br/>(nlp_service_upgrade.py :5001)"]
    NLP --> FAISS["FAISS IndexHNSWFlat (384-d)<br/>all-MiniLM-L6-v2"]
    NLP --> AST["Tree-Sitter AST Verifier<br/>Py · JS · TS · Go · Java · C++"]
    NLP <--> DB[("SQLite (WAL)<br/>sovereign_engine.db")]
```

---

## Core Capabilities

- **Semantic GCC Matching (`FAISS` + `all-MiniLM-L6-v2`):** Indexes 6 Tier-1 GCC engineering benchmarks (`STRIPE-BLR-INFRA`, `AMAZON-HYD-SYSTEMS`, `CRED-BLR-CORE`, `RAZORPAY-BLR-PAYMENTS`, `UBER-BLR-MOBILITY`, `ZOMATO-GGN-SCALE`) in `faiss.IndexHNSWFlat(384, 32)` for low-latency vector similarity search.
- **Asymmetric Skill-Deficit Engine (`JD \ R`):** Normalizes resume tokens across canonical aliases (e.g., `Postgres → PostgreSQL`, `K8s → Kubernetes`) to compute exact missing requirements and pre-populate a targeted **Build Plan**.
- **Multi-Language Tree-Sitter AST Verifier:** Parses submitted implementations across Python, JavaScript, TypeScript, Go, Java, and C++ to evaluate structural complexity, flag generic boilerplate, and automatically mint a SHA-256 **Skills Passport** on verification pass.
- **Persistent SQLite Storage & Inspector:** Stores benchmarks, resume audits, AST runs, and issued passports in `sovereign_engine.db` (`PRAGMA foreign_keys = ON`, WAL mode) with a live **Saved Records** tab in the UI.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, Motion |
| **API Gateway** | Node.js, Express, TypeScript (`tsx`) |
| **NLP & Vector Search** | Python 3.11, Flask, `faiss-cpu`, `sentence-transformers`, `pypdf` |
| **AST Verification** | `tree-sitter` (Python, JavaScript, TypeScript, Go, Java, C++) |
| **Database** | SQLite 3 (WAL mode) |

---

## Quickstart

### 1. Install Dependencies

```bash
cd work
npm install

# Create Python 3.11 virtual environment & install NLP/AST packages
python -m venv .venv
```

Activate the virtual environment and install Python dependencies:

```powershell
# Windows (PowerShell)
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

```bash
# macOS / Linux
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Run Locally

Start the Flask microservice and Express + Vite server in two terminals from `work/`:

```bash
# Terminal 1 — Flask NLP, Tree-Sitter AST & SQLite (:5001)
npm run dev:nlp
```

```bash
# Terminal 2 — Express Proxy & Vite Frontend (:3000)
npm run dev
```

Open **<http://localhost:3000>** to run resume audits, follow the pre-populated remediation roadmap, verify code via Tree-Sitter AST, and inspect live SQLite tables.

---

## API & Database Overview

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Express, Flask, FAISS index size, and DB row counts |
| `/api/analyze-resume` | `POST` | Runs FAISS HNSW match + token deficit analysis; persists to `candidate_audits` |
| `/api/validate-code-ast` | `POST` | Parses code via Tree-Sitter; persists to `ast_verifications` and mints `skills_passports` on pass |
| `/api/db/records` | `GET` | Returns row counts, ER schema metadata, and recent rows for all 4 tables |

---

## Project Structure

```text
work/
├── database.py               # SQLite schema, 6 GCC seed benchmarks & CRUD helpers
├── nlp_service_upgrade.py    # Flask API, FAISS HNSW index & Tree-Sitter AST verifier
├── server.ts                 # Express API proxy & Vite dev/static server
├── requirements.txt          # Python dependencies
├── package.json              # Node scripts & frontend dependencies
└── src/
    ├── App.tsx               # End-to-end workspace state (audit_id → roadmap → AST → passport)
    ├── data/mockData.ts      # GCC targets & baseline candidate profiles
    └── components/           # ResumeAuditPanel, RemediationRoadmap, AstVerificationPanel, DatabaseInspector, Nodes 1–5
```

## License

Released under the **MIT License**.

