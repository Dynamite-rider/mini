"""SQLite persistence layer for the Core-Deficit Sovereign Inversion & Upskilling Engine."""

from __future__ import annotations

import json
import os
import sqlite3
from contextlib import contextmanager
from typing import Any, Iterator

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("SOVEREIGN_DB_PATH", os.path.join(BASE_DIR, "sovereign_engine.db"))

SEED_BENCHMARKS: list[dict[str, Any]] = [
    {
        "node_id": "STRIPE-BLR-INFRA",
        "company": "Stripe India Hub",
        "role_title": "Core Payments Infrastructure Engineer",
        "required_tokens": [
            "Python",
            "FastAPI",
            "Docker",
            "Kafka",
            "CI/CD Pipeline",
            "PostgreSQL",
        ],
        "e_verify": "VERIFIED_GCC_TIER1",
        "sponsorship": "Direct India GCC + L1 Internal Mobility Eligible",
    },
    {
        "node_id": "AMAZON-HYD-SYSTEMS",
        "company": "Amazon Development Centre India",
        "role_title": "Distributed Systems & Cloud SDE",
        "required_tokens": [
            "Java",
            "Python",
            "Docker",
            "Kubernetes",
            "Distributed Systems",
            "CI/CD Pipeline",
        ],
        "e_verify": "VERIFIED_GCC_TIER1",
        "sponsorship": "Direct India GCC + Global Transfer Track",
    },
    {
        "node_id": "CRED-BLR-CORE",
        "company": "CRED",
        "role_title": "Core Backend & Ledger Platform Engineer",
        "required_tokens": [
            "Go",
            "Java",
            "Kafka",
            "PostgreSQL",
            "Redis",
            "Microservices",
        ],
        "e_verify": "VERIFIED_UNICORN_FINTECH",
        "sponsorship": "India Product Core (High-Equity Track)",
    },
    {
        "node_id": "RAZORPAY-BLR-PAYMENTS",
        "company": "Razorpay",
        "role_title": "High-Throughput Payment Gateway Engineer",
        "required_tokens": [
            "Go",
            "Python",
            "Kafka",
            "PostgreSQL",
            "Docker",
            "Kubernetes",
        ],
        "e_verify": "VERIFIED_FINTECH_TIER1",
        "sponsorship": "India Payments Core (Direct Engineering)",
    },
    {
        "node_id": "UBER-BLR-MOBILITY",
        "company": "Uber India Tech Core",
        "role_title": "Real-Time Dispatch & Mobility Systems Engineer",
        "required_tokens": [
            "Go",
            "Docker",
            "Kafka",
            "Redis",
            "PostgreSQL",
            "Kubernetes",
        ],
        "e_verify": "VERIFIED_GCC_TIER1",
        "sponsorship": "Direct India GCC + L1 Global Mobility",
    },
    {
        "node_id": "ZOMATO-GGN-SCALE",
        "company": "Zomato",
        "role_title": "Hyperlocal Scale & Logistics Infrastructure Engineer",
        "required_tokens": [
            "Go",
            "Python",
            "Redis",
            "Kafka",
            "Kubernetes",
            "Linux",
        ],
        "e_verify": "VERIFIED_HYPERLOCAL_CORE",
        "sponsorship": "Gurugram Core Infrastructure Track",
    },
]

SCHEMA_METADATA: list[dict[str, Any]] = [
    {
        "table": "corporate_benchmarks",
        "description": "Seeded Tier-1 GCC & high-scale engineering benchmark vectors loaded into FAISS IndexHNSWFlat(384, 32).",
        "primary_key": "node_id",
        "foreign_keys": [],
        "columns": [
            {"name": "node_id", "type": "TEXT", "constraints": "PRIMARY KEY"},
            {"name": "company", "type": "TEXT", "constraints": "NOT NULL"},
            {"name": "role_title", "type": "TEXT", "constraints": "NOT NULL"},
            {"name": "required_tokens", "type": "TEXT (JSON)", "constraints": "NOT NULL"},
            {"name": "e_verify", "type": "TEXT", "constraints": "NOT NULL"},
            {"name": "sponsorship", "type": "TEXT", "constraints": "NOT NULL"},
        ],
    },
    {
        "table": "candidate_audits",
        "description": "Persisted FAISS vector deficit analyses from /api/analyze-resume.",
        "primary_key": "id",
        "foreign_keys": ["matched_node_id -> corporate_benchmarks.node_id"],
        "columns": [
            {"name": "id", "type": "INTEGER", "constraints": "PRIMARY KEY AUTOINCREMENT"},
            {"name": "candidate_name", "type": "TEXT", "constraints": "NOT NULL"},
            {"name": "raw_text_snippet", "type": "TEXT", "constraints": "NOT NULL"},
            {"name": "matched_node_id", "type": "TEXT", "constraints": "FK -> corporate_benchmarks(node_id)"},
            {"name": "euclidean_distance", "type": "REAL", "constraints": "NOT NULL"},
            {"name": "ats_score", "type": "INTEGER", "constraints": "NOT NULL"},
            {"name": "matched_tokens", "type": "TEXT (JSON)", "constraints": "NOT NULL"},
            {"name": "deficit_tokens", "type": "TEXT (JSON)", "constraints": "NOT NULL"},
            {"name": "displaceability_rate", "type": "INTEGER", "constraints": "NOT NULL"},
            {"name": "created_at", "type": "TIMESTAMP", "constraints": "DEFAULT CURRENT_TIMESTAMP"},
        ],
    },
    {
        "table": "ast_verifications",
        "description": "Tree-Sitter structural AST verification & plagiarism checks linked to candidate_audits.",
        "primary_key": "id",
        "foreign_keys": ["audit_id -> candidate_audits.id"],
        "columns": [
            {"name": "id", "type": "INTEGER", "constraints": "PRIMARY KEY AUTOINCREMENT"},
            {"name": "audit_id", "type": "INTEGER", "constraints": "FK -> candidate_audits(id)"},
            {"name": "language", "type": "TEXT", "constraints": "NOT NULL"},
            {"name": "plagiarism_score", "type": "INTEGER", "constraints": "NOT NULL"},
            {"name": "status", "type": "TEXT", "constraints": "NOT NULL"},
            {"name": "matched_signature", "type": "TEXT", "constraints": "NULLABLE"},
            {"name": "structural_metrics", "type": "TEXT (JSON)", "constraints": "NOT NULL"},
            {"name": "created_at", "type": "TIMESTAMP", "constraints": "DEFAULT CURRENT_TIMESTAMP"},
        ],
    },
    {
        "table": "skills_passports",
        "description": "Cryptographic SHA-256 Skills Passports auto-issued on AST_VERIFIED_ORIGINAL_CODEBASE.",
        "primary_key": "passport_id",
        "foreign_keys": ["audit_id -> candidate_audits.id"],
        "columns": [
            {"name": "passport_id", "type": "TEXT", "constraints": "PRIMARY KEY (SHA-256)"},
            {"name": "audit_id", "type": "INTEGER", "constraints": "FK -> candidate_audits(id)"},
            {"name": "candidate_name", "type": "TEXT", "constraints": "NOT NULL"},
            {"name": "verified_tokens", "type": "TEXT (JSON)", "constraints": "NOT NULL"},
            {"name": "ast_status", "type": "TEXT", "constraints": "NOT NULL"},
            {"name": "issued_at", "type": "TIMESTAMP", "constraints": "DEFAULT CURRENT_TIMESTAMP"},
        ],
    },
]


@contextmanager
def get_connection(db_path: str = DB_PATH) -> Iterator[sqlite3.Connection]:
    """Yield a SQLite connection configured with Row factory and FK enforcement."""
    conn = sqlite3.connect(db_path, timeout=15.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.execute("PRAGMA journal_mode = WAL;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db(db_path: str = DB_PATH) -> None:
    """Create the 4 relational tables if missing and seed the 6 GCC benchmarks."""
    with get_connection(db_path) as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS corporate_benchmarks (
                node_id TEXT PRIMARY KEY,
                company TEXT NOT NULL,
                role_title TEXT NOT NULL,
                required_tokens TEXT NOT NULL,
                e_verify TEXT NOT NULL,
                sponsorship TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS candidate_audits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                candidate_name TEXT NOT NULL,
                raw_text_snippet TEXT NOT NULL,
                matched_node_id TEXT NOT NULL,
                euclidean_distance REAL NOT NULL,
                ats_score INTEGER NOT NULL,
                matched_tokens TEXT NOT NULL,
                deficit_tokens TEXT NOT NULL,
                displaceability_rate INTEGER NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (matched_node_id) REFERENCES corporate_benchmarks(node_id)
            );

            CREATE TABLE IF NOT EXISTS ast_verifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                audit_id INTEGER,
                language TEXT NOT NULL,
                plagiarism_score INTEGER NOT NULL,
                status TEXT NOT NULL,
                matched_signature TEXT,
                structural_metrics TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (audit_id) REFERENCES candidate_audits(id)
            );

            CREATE TABLE IF NOT EXISTS skills_passports (
                passport_id TEXT PRIMARY KEY,
                audit_id INTEGER,
                candidate_name TEXT NOT NULL,
                verified_tokens TEXT NOT NULL,
                ast_status TEXT NOT NULL,
                issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (audit_id) REFERENCES candidate_audits(id)
            );
            """
        )

        for item in SEED_BENCHMARKS:
            conn.execute(
                """
                INSERT OR IGNORE INTO corporate_benchmarks
                    (node_id, company, role_title, required_tokens, e_verify, sponsorship)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    item["node_id"],
                    item["company"],
                    item["role_title"],
                    json.dumps(item["required_tokens"]),
                    item["e_verify"],
                    item["sponsorship"],
                ),
            )


def _safe_json_loads(raw: Any, fallback: Any) -> Any:
    if not isinstance(raw, str):
        return raw if raw is not None else fallback
    try:
        return json.loads(raw)
    except Exception:
        return fallback


def get_benchmarks(db_path: str = DB_PATH) -> list[dict[str, Any]]:
    """Return all corporate benchmarks with parsed required_tokens."""
    with get_connection(db_path) as conn:
        rows = conn.execute(
            """
            SELECT node_id, company, role_title, required_tokens, e_verify, sponsorship
            FROM corporate_benchmarks
            ORDER BY node_id ASC
            """
        ).fetchall()
    return [
        {
            "node_id": r["node_id"],
            "company": r["company"],
            "role_title": r["role_title"],
            "required_tokens": _safe_json_loads(r["required_tokens"], []),
            "e_verify": r["e_verify"],
            "sponsorship": r["sponsorship"],
        }
        for r in rows
    ]


def insert_candidate_audit(
    *,
    candidate_name: str,
    raw_text_snippet: str,
    matched_node_id: str,
    euclidean_distance: float,
    ats_score: int,
    matched_tokens: list[str],
    deficit_tokens: list[str],
    displaceability_rate: int,
    db_path: str = DB_PATH,
) -> int:
    """Persist a resume analysis into candidate_audits and return its audit_id."""
    with get_connection(db_path) as conn:
        cursor = conn.execute(
            """
            INSERT INTO candidate_audits (
                candidate_name,
                raw_text_snippet,
                matched_node_id,
                euclidean_distance,
                ats_score,
                matched_tokens,
                deficit_tokens,
                displaceability_rate
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                candidate_name,
                raw_text_snippet,
                matched_node_id,
                float(euclidean_distance),
                int(ats_score),
                json.dumps(matched_tokens),
                json.dumps(deficit_tokens),
                int(displaceability_rate),
            ),
        )
        return int(cursor.lastrowid)


def get_candidate_audit(audit_id: int, db_path: str = DB_PATH) -> dict[str, Any] | None:
    """Fetch a single candidate_audits row by id."""
    with get_connection(db_path) as conn:
        row = conn.execute(
            "SELECT * FROM candidate_audits WHERE id = ?",
            (audit_id,),
        ).fetchone()
    if row is None:
        return None
    return {
        "id": row["id"],
        "candidate_name": row["candidate_name"],
        "raw_text_snippet": row["raw_text_snippet"],
        "matched_node_id": row["matched_node_id"],
        "euclidean_distance": row["euclidean_distance"],
        "ats_score": row["ats_score"],
        "matched_tokens": _safe_json_loads(row["matched_tokens"], []),
        "deficit_tokens": _safe_json_loads(row["deficit_tokens"], []),
        "displaceability_rate": row["displaceability_rate"],
        "created_at": row["created_at"],
    }


def insert_ast_verification(
    *,
    audit_id: int | None,
    language: str,
    plagiarism_score: int,
    status: str,
    matched_signature: str | None,
    structural_metrics: dict[str, Any],
    db_path: str = DB_PATH,
) -> int:
    """Persist a Tree-Sitter verification result into ast_verifications."""
    valid_audit_id: int | None = None
    if audit_id is not None:
        if get_candidate_audit(audit_id, db_path=db_path) is not None:
            valid_audit_id = audit_id

    with get_connection(db_path) as conn:
        cursor = conn.execute(
            """
            INSERT INTO ast_verifications (
                audit_id,
                language,
                plagiarism_score,
                status,
                matched_signature,
                structural_metrics
            ) VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                valid_audit_id,
                language,
                int(plagiarism_score),
                status,
                matched_signature,
                json.dumps(structural_metrics),
            ),
        )
        return int(cursor.lastrowid)


def issue_skills_passport(
    *,
    passport_id: str,
    audit_id: int | None,
    candidate_name: str,
    verified_tokens: list[str],
    ast_status: str,
    db_path: str = DB_PATH,
) -> dict[str, Any]:
    """Insert a SHA-256 Skills Passport into skills_passports and return the stored record."""
    valid_audit_id: int | None = None
    if audit_id is not None:
        if get_candidate_audit(audit_id, db_path=db_path) is not None:
            valid_audit_id = audit_id

    with get_connection(db_path) as conn:
        conn.execute(
            """
            INSERT OR REPLACE INTO skills_passports (
                passport_id,
                audit_id,
                candidate_name,
                verified_tokens,
                ast_status
            ) VALUES (?, ?, ?, ?, ?)
            """,
            (
                passport_id,
                valid_audit_id,
                candidate_name,
                json.dumps(verified_tokens),
                ast_status,
            ),
        )
        row = conn.execute(
            "SELECT * FROM skills_passports WHERE passport_id = ?",
            (passport_id,),
        ).fetchone()

    return {
        "passport_id": row["passport_id"],
        "audit_id": row["audit_id"],
        "candidate_name": row["candidate_name"],
        "verified_tokens": _safe_json_loads(row["verified_tokens"], []),
        "ast_status": row["ast_status"],
        "issued_at": row["issued_at"],
    }


def get_db_records(limit: int = 50, db_path: str = DB_PATH) -> dict[str, Any]:
    """Return row counts, ER schema summary, and recent rows for all 4 tables."""
    with get_connection(db_path) as conn:
        counts = {
            "corporate_benchmarks": conn.execute("SELECT COUNT(*) FROM corporate_benchmarks").fetchone()[0],
            "candidate_audits": conn.execute("SELECT COUNT(*) FROM candidate_audits").fetchone()[0],
            "ast_verifications": conn.execute("SELECT COUNT(*) FROM ast_verifications").fetchone()[0],
            "skills_passports": conn.execute("SELECT COUNT(*) FROM skills_passports").fetchone()[0],
        }

        bench_rows = conn.execute(
            "SELECT * FROM corporate_benchmarks ORDER BY node_id ASC LIMIT ?",
            (limit,),
        ).fetchall()
        audit_rows = conn.execute(
            "SELECT * FROM candidate_audits ORDER BY id DESC LIMIT ?",
            (limit,),
        ).fetchall()
        ast_rows = conn.execute(
            "SELECT * FROM ast_verifications ORDER BY id DESC LIMIT ?",
            (limit,),
        ).fetchall()
        passport_rows = conn.execute(
            "SELECT * FROM skills_passports ORDER BY issued_at DESC LIMIT ?",
            (limit,),
        ).fetchall()

    return {
        "database_file": os.path.basename(db_path),
        "counts": counts,
        "schema": SCHEMA_METADATA,
        "records": {
            "corporate_benchmarks": [
                {
                    "node_id": r["node_id"],
                    "company": r["company"],
                    "role_title": r["role_title"],
                    "required_tokens": _safe_json_loads(r["required_tokens"], []),
                    "e_verify": r["e_verify"],
                    "sponsorship": r["sponsorship"],
                }
                for r in bench_rows
            ],
            "candidate_audits": [
                {
                    "id": r["id"],
                    "candidate_name": r["candidate_name"],
                    "raw_text_snippet": r["raw_text_snippet"],
                    "matched_node_id": r["matched_node_id"],
                    "euclidean_distance": round(float(r["euclidean_distance"]), 4),
                    "ats_score": r["ats_score"],
                    "matched_tokens": _safe_json_loads(r["matched_tokens"], []),
                    "deficit_tokens": _safe_json_loads(r["deficit_tokens"], []),
                    "displaceability_rate": r["displaceability_rate"],
                    "created_at": r["created_at"],
                }
                for r in audit_rows
            ],
            "ast_verifications": [
                {
                    "id": r["id"],
                    "audit_id": r["audit_id"],
                    "language": r["language"],
                    "plagiarism_score": r["plagiarism_score"],
                    "status": r["status"],
                    "matched_signature": r["matched_signature"],
                    "structural_metrics": _safe_json_loads(r["structural_metrics"], {}),
                    "created_at": r["created_at"],
                }
                for r in ast_rows
            ],
            "skills_passports": [
                {
                    "passport_id": r["passport_id"],
                    "audit_id": r["audit_id"],
                    "candidate_name": r["candidate_name"],
                    "verified_tokens": _safe_json_loads(r["verified_tokens"], []),
                    "ast_status": r["ast_status"],
                    "issued_at": r["issued_at"],
                }
                for r in passport_rows
            ],
        },
    }


if __name__ == "__main__":
    init_db()
    summary = get_db_records()
    print(f"Initialized {DB_PATH} -> counts={summary['counts']}")
