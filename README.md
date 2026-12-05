# Sovereign Recruitment Inversion Engine

A full-stack, local-first competency mapping and code verification platform built to address high-dimensional resume information loss, keyword drift, and boilerplate portfolio plagiarism in technical hiring (aligned with **UN SDG Targets 8.6 & 4.4**).

## Core Architecture

```text
┌─────────────────────────┐        ┌──────────────────────────┐      ┌───────────────────────────────┐
│  React 19 + Vite UI     │─────▶│  Express TS Proxy        │─────▶│  Flask Python Microservice   │
│  (Port 3000)            │        │  (server.ts)             │      │  (nlp_service_upgrade.py)     │
└─────────────────────────┘        └──────────────────────────┘      └───────────────┬───────────────┘
                                                                                   │
                        ┌──────────────────────────────────────────────────────────┤
                        ▼                                                          ▼
        ┌───────────────────────────────┐                          ┌───────────────────────────────┐
        │  FAISS IndexHNSWFlat (384-D)  │                          │  Tree-Sitter Multi-Lang AST   │
        │  all-MiniLM-L6-v2 Embeddings  │                          │  Py / JS / TS / Go / Java / C++│
        └───────────────┬───────────────┘                          └───────────────┬───────────────┘
                        │                                                          │
                        └────────────────────────────┬─────────────────────────────┘
                                                     ▼
                                     ┌───────────────────────────────┐
                                     │  SQLite Relational Storage    │
                                     │  (sovereign_engine.db - WAL)  │
                                     └───────────────────────────────┘


Key Engineering Modules

1. Semantic Vector Retrieval (FAISS + all-MiniLM-L6-v2): Indexes corporate GCC role benchmarks (STRIPE-BLR-INFRA, AMAZON-HYD-SYSTEMS, CRED-BLR-CORE, RAZORPAY-BLR-PAYMENTS, UBER-BLR-MOBILITY, ZOMATO-GGN-SCALE) in a 384-dimensional faiss.IndexHNSWFlat(384, 32) graph for fast K-Nearest Neighbors ($K=1$) role matching.

2. Asymmetric Skill-Deficit Engine ($JD \setminus R$): Normalizes candidate tokens using a canonical technical alias map (e.g., Postgres $\rightarrow$ PostgreSQL, K8s $\rightarrow$ Kubernetes) and computes exact missing technical requirements.

3. Identifier-Blind Multi-Language AST Verifier (Tree-Sitter): Parses submitted code across Python, JavaScript, TypeScript, Go, Java, and C++ using compiled Tree-Sitter grammars, stripping variable names and comments to detect boilerplate clones and mint SHA-256 Skills Passports for original implementations.

4. Persistent Relational Database (SQLite): Enforces foreign-key integrity (PRAGMA foreign_keys = ON) across four tables (corporate_benchmarks, candidate_audits, ast_verifications, skills_passports) with an interactive Database Inspector tab in the UI.

Tech Stack

• Frontend: React 19, TypeScript, Vite, Tailwind CSS, Three.js
• API Gateway: Node.js, Express, TypeScript (tsx)
• NLP & Vector Microservice: Python 3.11, Flask, faiss-cpu, sentence-transformers, pypdf
• AST Parsing: tree-sitter (Python, JavaScript, TypeScript, Go, Java, C++ grammars)
• Database: SQLite3 (WAL mode)

2-Step Quickstart Setup


1. Install Dependencies

Navigate to the work/ directory and install both Node and Python dependencies:
bash 

cd work

# Install frontend and Express gateway dependencies
npm install

# Create Python virtual environment and install NLP/AST dependencies
python -m venv .venv 

# Windows PowerShell:
.venv\Scripts\Activate.ps1

# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt

(Use code with caution.)

2. Run the Full-Stack Application

Open two terminals inside the work/ directory:

Terminal 1 — Start the Python FAISS & Tree-Sitter Microservice:

bash-

npm run dev:nlp

(Use code with caution.)

Terminal 2 — Start the Express Proxy & Vite Frontend:

bash

npm run dev

(Use code with caution.)

Open http://localhost:3000 in your browser to run resume audits, generate mutated remediation roadmaps, verify code via Tree-Sitter AST, and inspect live SQLite records.

License

This project is built on permissive MIT/BSD/Apache-2.0 open-source components and is released under the MIT License.
