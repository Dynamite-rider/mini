"""Flask NLP & Tree-Sitter AST microservice backed by FAISS HNSW and SQLite."""

from __future__ import annotations

import hashlib
import io
import os
import re
import time
import urllib.request
from typing import Any

os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

import faiss
import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS
from pypdf import PdfReader
from tree_sitter import Language, Parser

import database

try:
    from sentence_transformers import SentenceTransformer
except Exception:  # pragma: no cover - defensive fallback if torch/HF fails
    SentenceTransformer = None

import tree_sitter_cpp
import tree_sitter_go
import tree_sitter_java
import tree_sitter_javascript
import tree_sitter_python
import tree_sitter_typescript

app = Flask(__name__)
CORS(app)

NLP_PORT = int(os.environ.get("NLP_PORT", "5001"))
EMBEDDING_DIM = 384
HNSW_M = 32

# Token normalization aliases for deterministic skill matching
TOKEN_ALIASES: dict[str, list[str]] = {
    "Python": ["python", "py3", "pytest", "asyncio"],
    "FastAPI": ["fastapi", "starlette", "pydantic", "uvicorn"],
    "Docker": ["docker", "dockerfile", "containerization", "containers"],
    "Kafka": ["kafka", "confluent", "redpanda", "event streaming", "commit log"],
    "CI/CD Pipeline": ["ci/cd", "cicd", "ci/cd pipeline", "github actions", "gitlab ci", "jenkins"],
    "PostgreSQL": ["postgresql", "postgres", "psql", "pgvector"],
    "Java": ["java", "spring boot", "jvm", "maven", "gradle"],
    "Kubernetes": ["kubernetes", "k8s", "helm", "kubectl", "eks"],
    "Distributed Systems": ["distributed systems", "consensus", "raft", "sharding", "replication", "idempotency"],
    "Go": ["golang", "go ", "goroutine", "goroutines", "gin", "fiber"],
    "Redis": ["redis", "in-memory cache", "pub/sub", "valkey"],
    "Microservices": ["microservices", "grpc", "service mesh", "api gateway"],
    "Linux": ["linux", "ubuntu", "systemd", "bash", "ebpf", "posix"],
}

DEFENSIVE_SKILLS = {
    "docker",
    "kafka",
    "kubernetes",
    "postgresql",
    "linux",
    "ci/cd pipeline",
    "fastapi",
    "redis",
    "go",
    "distributed systems",
    "microservices",
}

LANGUAGE_MODULES: dict[str, Any] = {
    "python": tree_sitter_python,
    "javascript": tree_sitter_javascript,
    "typescript": tree_sitter_typescript,
    "go": tree_sitter_go,
    "java": tree_sitter_java,
    "cpp": tree_sitter_cpp,
}


def _get_ts_language(lang_key: str) -> Language:
    module = LANGUAGE_MODULES[lang_key]
    if lang_key == "typescript":
        return Language(module.language_typescript())
    return Language(module.language())


class EmbeddingEngine:
    """384-d SentenceTransformer encoder with deterministic offline fallback."""

    def __init__(self) -> None:
        self.model = None
        self.backend_name = "deterministic-hash-384"
        if SentenceTransformer is not None:
            try:
                self.model = SentenceTransformer("all-MiniLM-L6-v2", local_files_only=True)
                self.backend_name = "all-MiniLM-L6-v2"
            except Exception:
                if os.environ.get("ALLOW_HF_DOWNLOAD", "").lower() in {"1", "true", "yes"}:
                    try:
                        urllib.request.urlopen(
                            "https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/resolve/main/config.json",
                            timeout=4,
                        ).close()
                        self.model = SentenceTransformer("all-MiniLM-L6-v2")
                        self.backend_name = "all-MiniLM-L6-v2"
                    except Exception as exc:  # pragma: no cover - offline/cache miss fallback
                        print(f"[NLP] Warning: could not load all-MiniLM-L6-v2 ({exc}); using deterministic 384-d fallback.")
                else:
                    print("[NLP] Local cache miss for all-MiniLM-L6-v2; using deterministic 384-d encoder (set ALLOW_HF_DOWNLOAD=1 to fetch HF weights).")

    def encode(self, texts: list[str]) -> np.ndarray:
        if self.model is not None:
            vectors = self.model.encode(texts, convert_to_numpy=True, normalize_embeddings=False)
            return np.asarray(vectors, dtype=np.float32)

        # Deterministic char/word trigram projection into R^384
        mat = np.zeros((len(texts), EMBEDDING_DIM), dtype=np.float32)
        for row_idx, text in enumerate(texts):
            tokens = re.findall(r"[a-z0-9_+#/.-]+", text.lower())
            for tok in tokens:
                digest = hashlib.sha256(tok.encode("utf-8")).digest()
                for j in range(0, len(digest), 2):
                    bucket = int.from_bytes(digest[j : j + 2], "big") % EMBEDDING_DIM
                    sign = 1.0 if (digest[j] & 1) == 0 else -1.0
                    mat[row_idx, bucket] += sign
            norm = np.linalg.norm(mat[row_idx])
            if norm > 0:
                mat[row_idx] /= norm
        return mat


encoder = EmbeddingEngine()
benchmarks_cache: list[dict[str, Any]] = []
faiss_index: faiss.IndexHNSWFlat | None = None


def load_faiss_from_sqlite() -> None:
    """Initialize SQLite and load corporate_benchmarks into FAISS IndexHNSWFlat(384, 32)."""
    global benchmarks_cache, faiss_index
    database.init_db()
    benchmarks_cache = database.get_benchmarks()

    index = faiss.IndexHNSWFlat(EMBEDDING_DIM, HNSW_M)
    if benchmarks_cache:
        corpus = [
            f"{b['company']} {b['role_title']} {' '.join(b['required_tokens'])}"
            for b in benchmarks_cache
        ]
        vecs = encoder.encode(corpus)
        index.add(vecs)
    faiss_index = index
    print(
        f"[NLP] Loaded {len(benchmarks_cache)} benchmarks from SQLite into "
        f"faiss.IndexHNSWFlat({EMBEDDING_DIM}, {HNSW_M}) via {encoder.backend_name}"
    )


def _extract_resume_text() -> tuple[str, str, str | None]:
    """Extract (resume_text, candidate_name, target_node_id) from JSON or multipart PDF."""
    if request.content_type and "multipart/form-data" in request.content_type:
        candidate_name = (request.form.get("candidate_name") or "Anonymous Candidate").strip()
        target_node_id = (request.form.get("target_node_id") or "").strip() or None
        resume_text = (request.form.get("resume_text") or "").strip()

        uploaded = request.files.get("resume_pdf") or request.files.get("file")
        if uploaded and uploaded.filename:
            pdf_bytes = uploaded.read()
            reader = PdfReader(io.BytesIO(pdf_bytes))
            extracted_pages = [page.extract_text() or "" for page in reader.pages]
            pdf_text = "\n".join(extracted_pages).strip()
            if pdf_text:
                resume_text = f"{resume_text}\n{pdf_text}".strip() if resume_text else pdf_text
        return resume_text, candidate_name, target_node_id

    data = request.get_json(silent=True) or {}
    resume_text = str(data.get("resume_text") or "").strip()
    candidate_name = str(data.get("candidate_name") or "Anonymous Candidate").strip()
    target_node_id_raw = data.get("target_node_id")
    target_node_id = str(target_node_id_raw).strip() if target_node_id_raw else None
    return resume_text, candidate_name, target_node_id


def _extract_matched_tokens(resume_text: str, required_tokens: list[str]) -> tuple[list[str], list[str], list[str]]:
    lower_text = f" {resume_text.lower()} "
    matched: list[str] = []
    deficit: list[str] = []

    for token in required_tokens:
        aliases = TOKEN_ALIASES.get(token, [token.lower()])
        found = any(
            (alias in lower_text)
            if (" " in alias or "/" in alias)
            else bool(re.search(rf"(?<![a-z0-9]){re.escape(alias.strip())}(?![a-z0-9])", lower_text))
            for alias in aliases
        )
        if found:
            matched.append(token)
        else:
            deficit.append(token)

    all_detected: list[str] = []
    for canonical, aliases in TOKEN_ALIASES.items():
        if any(alias.strip() in lower_text for alias in aliases):
            all_detected.append(canonical)

    return matched, deficit, all_detected


@app.get("/")
def index():
    records = database.get_db_records(limit=1)
    counts = records["counts"]
    return (
        f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Sovereign NLP & AST Microservice (:5001)</title>
  <style>
    body {{ font-family: system-ui, -apple-system, sans-serif; max-width: 760px; margin: 40px auto; padding: 0 20px; background: #0f172a; color: #e2e8f0; }}
    .card {{ background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 20px; margin-top: 16px; }}
    code {{ background: #0f172a; padding: 2px 6px; border-radius: 4px; color: #93c5fd; }}
    a {{ color: #818cf8; }}
    .ok {{ color: #34d399; font-weight: 700; }}
  </style>
</head>
<body>
  <h1>Sovereign NLP &amp; Tree-Sitter AST Microservice</h1>
  <p>Status: <span class="ok">ONLINE</span> · Encoder: <code>{encoder.backend_name}</code> · FAISS Vectors: <code>{int(faiss_index.ntotal) if faiss_index is not None else 0}</code></p>
  <div class="card">
    <h3>SQLite Row Counts (<code>{records["database_file"]}</code>)</h3>
    <ul>
      <li><code>corporate_benchmarks</code>: {counts["corporate_benchmarks"]}</li>
      <li><code>candidate_audits</code>: {counts["candidate_audits"]}</li>
      <li><code>ast_verifications</code>: {counts["ast_verifications"]}</li>
      <li><code>skills_passports</code>: {counts["skills_passports"]}</li>
    </ul>
  </div>
  <div class="card">
    <h3>Endpoints</h3>
    <ul>
      <li><a href="/api/health">GET /api/health</a></li>
      <li><a href="/api/db/records">GET /api/db/records</a></li>
      <li><code>POST /api/analyze-resume</code></li>
      <li><code>POST /api/validate-code-ast</code></li>
    </ul>
    <p>Full-stack UI + Express proxy runs at <a href="http://localhost:3000">http://localhost:3000</a> (via <code>npm run dev</code>).</p>
  </div>
</body>
</html>""",
        200,
        {"Content-Type": "text/html; charset=utf-8"},
    )


@app.get("/favicon.ico")
def favicon():
    return ("", 204)


@app.get("/api/health")
def health():
    records = database.get_db_records(limit=1)
    return jsonify(
        {
            "status": "ok",
            "service": "sovereign-nlp-ast-service",
            "encoder": encoder.backend_name,
            "faiss_index_vectors": int(faiss_index.ntotal) if faiss_index is not None else 0,
            "db_file": records["database_file"],
            "counts": records["counts"],
        }
    )


@app.post("/api/analyze-resume")
def analyze_resume():
    if faiss_index is None or not benchmarks_cache:
        load_faiss_from_sqlite()

    resume_text, candidate_name, target_node_id = _extract_resume_text()
    if not resume_text:
        return jsonify({"error": "resume_text (or non-empty resume_pdf) is required"}), 400

    assert faiss_index is not None
    query_vec = encoder.encode([resume_text])
    k = len(benchmarks_cache)
    distances, indices = faiss_index.search(query_vec, k)

    ranked_benchmarks: list[dict[str, Any]] = []
    selected_benchmark: dict[str, Any] | None = None
    selected_distance: float = 0.0

    for rank_idx, (bench_idx, dist) in enumerate(zip(indices[0], distances[0])):
        if bench_idx < 0 or bench_idx >= len(benchmarks_cache):
            continue
        bench = benchmarks_cache[bench_idx]
        dist_val = round(float(dist), 4)
        ranked_benchmarks.append(
            {
                "rank": rank_idx + 1,
                "node_id": bench["node_id"],
                "company": bench["company"],
                "role_title": bench["role_title"],
                "euclidean_distance": dist_val,
            }
        )
        if target_node_id and bench["node_id"] == target_node_id:
            selected_benchmark = bench
            selected_distance = dist_val

    if selected_benchmark is None:
        top_idx = int(indices[0][0])
        selected_benchmark = benchmarks_cache[top_idx]
        selected_distance = round(float(distances[0][0]), 4)

    required_tokens: list[str] = selected_benchmark["required_tokens"]
    matched_tokens, deficit_tokens, all_detected = _extract_matched_tokens(resume_text, required_tokens)

    token_ratio = (len(matched_tokens) / len(required_tokens)) if required_tokens else 0.0
    semantic_bonus = max(0.0, 1.0 - min(selected_distance, 2.0) / 2.0) * 18.0
    ats_score = max(5, min(99, round(token_ratio * 82.0 + semantic_bonus)))

    defensive_hits = sum(1 for tok in all_detected if tok.lower() in DEFENSIVE_SKILLS)
    displaceability_rate = max(12, min(92, 88 - defensive_hits * 11))

    snippet = re.sub(r"\s+", " ", resume_text)[:240]
    audit_id = database.insert_candidate_audit(
        candidate_name=candidate_name,
        raw_text_snippet=snippet,
        matched_node_id=selected_benchmark["node_id"],
        euclidean_distance=selected_distance,
        ats_score=ats_score,
        matched_tokens=matched_tokens,
        deficit_tokens=deficit_tokens,
        displaceability_rate=displaceability_rate,
    )

    return jsonify(
        {
            "audit_id": audit_id,
            "candidate_name": candidate_name,
            "matched_node_id": selected_benchmark["node_id"],
            "company": selected_benchmark["company"],
            "role_title": selected_benchmark["role_title"],
            "e_verify": selected_benchmark["e_verify"],
            "sponsorship": selected_benchmark["sponsorship"],
            "euclidean_distance": selected_distance,
            "ats_score": ats_score,
            "matched_tokens": matched_tokens,
            "deficit_tokens": deficit_tokens,
            "displaceability_rate": displaceability_rate,
            "benchmark_rankings": ranked_benchmarks,
        }
    )


def _walk_tree_metrics(root_node: Any) -> dict[str, Any]:
    total_nodes = 0
    max_depth = 0
    function_count = 0
    class_count = 0
    control_flow_count = 0
    async_constructs = 0
    syntax_errors = 0
    node_histogram: dict[str, int] = {}

    function_types = {
        "function_definition",
        "function_declaration",
        "arrow_function",
        "method_definition",
        "method_declaration",
        "async_function_definition",
    }
    class_types = {"class_definition", "class_declaration", "struct_item", "type_declaration"}
    control_types = {
        "if_statement",
        "for_statement",
        "while_statement",
        "try_statement",
        "catch_clause",
        "except_clause",
        "match_statement",
        "switch_statement",
    }
    async_types = {"await", "await_expression", "async", "go_statement", "select_statement"}

    stack: list[tuple[Any, int]] = [(root_node, 0)]
    preorder_types: list[str] = []

    while stack:
        node, depth = stack.pop()
        total_nodes += 1
        if depth > max_depth:
            max_depth = depth

        ntype = node.type
        node_histogram[ntype] = node_histogram.get(ntype, 0) + 1
        if len(preorder_types) < 120:
            preorder_types.append(ntype)

        if node.is_error or ntype == "ERROR" or node.is_missing:
            syntax_errors += 1
        if ntype in function_types:
            function_count += 1
        if ntype in class_types:
            class_count += 1
        if ntype in control_types:
            control_flow_count += 1
        if ntype in async_types or ("async" in ntype):
            async_constructs += 1

        for child in reversed(node.children):
            stack.append((child, depth + 1))

    fingerprint = hashlib.sha256("|".join(preorder_types).encode("utf-8")).hexdigest()[:16]
    return {
        "total_nodes": total_nodes,
        "max_depth": max_depth,
        "function_count": function_count,
        "class_count": class_count,
        "control_flow_count": control_flow_count,
        "async_constructs": async_constructs,
        "syntax_errors": syntax_errors,
        "unique_node_types": len(node_histogram),
        "ast_fingerprint": fingerprint,
    }


def _evaluate_ast_originality(code: str, metrics: dict[str, Any]) -> tuple[int, str, str]:
    lower = code.lower()
    if metrics["syntax_errors"] > 0:
        return 82, "SYNTAX_ERROR_DETECTED", "AST_SYNTAX_ERROR"

    boilerplate_patterns = [
        ("GENERIC_TODO_CRUD_V1", ["todo", "addtodo", "deletetodo", "todos.push", "usestate([])"]),
        ("TRIVIAL_HELLO_WORLD", ["print(\"hello world\")", "console.log(\"hello world\")", "fmt.println(\"hello world\")"]),
        ("STANDARD_FIBONACCI_CLONE", ["def fib(", "fibonacci(", "fib(n - 1) + fib(n - 2)"]),
    ]
    for sig_name, needles in boilerplate_patterns:
        hits = sum(1 for needle in needles if needle in lower)
        if hits >= 2 or (sig_name == "TRIVIAL_HELLO_WORLD" and metrics["total_nodes"] < 30):
            return 88, sig_name, "BOILERPLATE_DETECTED"

    if metrics["total_nodes"] < 35 or (metrics["function_count"] == 0 and metrics["class_count"] == 0):
        return 68, "LOW_STRUCTURAL_ENTROPY", "BOILERPLATE_DETECTED"

    # Compute low plagiarism score for rich original architectures
    complexity_credit = min(
        22,
        metrics["function_count"] * 3
        + metrics["class_count"] * 4
        + metrics["control_flow_count"] * 2
        + metrics["async_constructs"] * 3,
    )
    plagiarism_score = max(4, 24 - complexity_credit)
    return plagiarism_score, "NONE_ORIGINAL_ARCHITECTURE", "AST_VERIFIED_ORIGINAL_CODEBASE"


@app.post("/api/validate-code-ast")
def validate_code_ast():
    data = request.get_json(silent=True) or {}
    code = str(data.get("code") or "")
    language = str(data.get("language") or "python").strip().lower()
    raw_audit_id = data.get("audit_id")
    audit_id = int(raw_audit_id) if raw_audit_id is not None and str(raw_audit_id).strip() != "" else None

    if not code.strip():
        return jsonify({"error": "code is required"}), 400
    if language not in LANGUAGE_MODULES:
        return jsonify({"error": f"Unsupported language '{language}'. Supported: {sorted(LANGUAGE_MODULES)}"}), 400

    parser = Parser(_get_ts_language(language))
    tree = parser.parse(code.encode("utf-8"))
    metrics = _walk_tree_metrics(tree.root_node)
    plagiarism_score, matched_signature, status = _evaluate_ast_originality(code, metrics)

    verification_id = database.insert_ast_verification(
        audit_id=audit_id,
        language=language,
        plagiarism_score=plagiarism_score,
        status=status,
        matched_signature=matched_signature,
        structural_metrics=metrics,
    )

    passport_record: dict[str, Any] | None = None
    if status == "AST_VERIFIED_ORIGINAL_CODEBASE":
        linked_audit = database.get_candidate_audit(audit_id) if audit_id is not None else None
        candidate_name = (
            linked_audit["candidate_name"]
            if linked_audit is not None
            else str(data.get("candidate_name") or "Sovereign Candidate").strip()
        )
        verified_tokens = (
            linked_audit["matched_tokens"]
            if linked_audit is not None
            else list(data.get("verified_tokens") or [])
        )
        passport_seed = f"{audit_id}:{candidate_name}:{metrics['ast_fingerprint']}:{time.time_ns()}"
        passport_id = hashlib.sha256(passport_seed.encode("utf-8")).hexdigest()
        passport_record = database.issue_skills_passport(
            passport_id=passport_id,
            audit_id=audit_id,
            candidate_name=candidate_name,
            verified_tokens=verified_tokens,
            ast_status=status,
        )

    return jsonify(
        {
            "verification_id": verification_id,
            "audit_id": audit_id,
            "language": language,
            "plagiarism_score": plagiarism_score,
            "status": status,
            "matched_signature": matched_signature,
            "structural_metrics": metrics,
            "passport_id": passport_record["passport_id"] if passport_record else None,
            "skills_passport": passport_record,
        }
    )


@app.get("/api/db/records")
def get_records():
    limit = request.args.get("limit", default=50, type=int)
    limit = max(1, min(limit, 200))
    return jsonify(database.get_db_records(limit=limit))


if __name__ == "__main__":
    load_faiss_from_sqlite()
    app.run(host="127.0.0.1", port=NLP_PORT, debug=False)
