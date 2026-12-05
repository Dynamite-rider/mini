# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** Undergraduate software engineering candidates (particularly from Tier-2/Tier-3 Indian engineering colleges) targeting off-campus technical roles at Tier-1 Global Capability Centers (GCCs) and high-scale tech startups.
- **Core Job to be Done:** Execute a 4-stage workflow to bypass automated ATS rejections and restrictive campus placement bottlenecks:
  1. Diagnose exact ATS skill deficits (`JD \ R`) via FAISS vector search (`ResumeAuditPanel`).
  2. Complete plagiarism-free, open-source engineering sprints with localized load constraints (`RemediationRoadmap`).
  3. Prove code originality across 6 languages via identifier-blind Tree-Sitter AST verification (`AstVerificationPanel`).
  4. Mint a verifiable SHA-256 Skills Passport persisted in SQLite (`Node2SkillsPassport`).
- **Secondary users:** Technical recruiters and academic evaluators inspecting `DatabaseInspector` and the Skills Passport ledger to verify candidate proof-of-work.

## Product Purpose

- **Purpose:** Serve as an off-campus Proof-of-Competency Inversion Engine that turns resume skill deficits into verified, non-boilerplate engineering implementations backed by relational SQLite records.
- **Success criteria:** Candidates close exact infrastructure skill gaps without paid ed-tech courses or resume keyword stuffing, and pass Tree-Sitter AST originality gates to earn a verifiable SHA-256 Skills Passport.

## Positioning

- **Uncopyable mechanism:** An end-to-end "Deficit-to-Verified-AST" execution loop:
  1. Asymmetric Vector-Deficit Isolation (`JD \ R`) using `faiss.IndexHNSWFlat(384, 32)` with local `all-MiniLM-L6-v2` embeddings and canonical token normalization.
  2. Anti-Plagiarism Task Mutation injecting localized constraints (e.g., Bengaluru Metro telemetry, UPI burst loads) so generic tutorial clones cannot pass.
  3. Identifier-Blind Tree-Sitter AST Proof-of-Work across Python, JavaScript, TypeScript, Go, Java, and C++, minting a SHA-256 `skills_passports` record only when structural boilerplate is ruled out.
- **Differentiation:** Unlike symmetric resume scanners that encourage keyword stuffing, SkillBridge optimizes cryptographically backed execution to bypass arbitrary 7.0/8.0 CGPA cutoffs and restrictive campus TPO "One Student, One Job" rules.

## Operating Context

- **Local-first runtime:** Runs locally via Vite + React 19 frontend, Express proxy (`server.ts`), Flask NLP/AST microservice (`nlp_service_upgrade.py`), and SQLite (`sovereign_engine.db` in WAL mode with `PRAGMA foreign_keys = ON`).
- **Seeded GCC benchmarks:** `STRIPE-BLR-INFRA`, `AMAZON-HYD-SYSTEMS`, `CRED-BLR-CORE`, `RAZORPAY-BLR-PAYMENTS`, `UBER-BLR-MOBILITY`, and `ZOMATO-GGN-SCALE`.

## Capabilities and Constraints

- **Zero-cost, local-first execution:** PDF parsing (`pypdf`), semantic vector search (FAISS + local `all-MiniLM-L6-v2`), AST verification (`tree-sitter`), and relational storage (`sqlite3`) must run deterministically on local hardware without paid cloud LLM lock-in or external data leakage.
- **100% permissive licensing:** Dependencies must remain strictly permissive (MIT / BSD / Apache-2.0); copyleft libraries (GPL/AGPL such as PyMuPDF or JPlag) are barred.
- **Proof-of-work over keyword stuffing:** Never auto-rewrite resumes or fabricate keyword claims; `skills_passports` records may only be minted after an `audit_id` passes `AST_VERIFIED_ORIGINAL_CODEBASE`.
- **Zero-tuition, anti-predatory upskilling (UN SDG 8.6 & 4.4):** Remediation roadmaps must link exclusively to free, open-source documentation and mutated engineering specs, never paid ed-tech courses or paywalled certificates.
- **Candidate privacy & relational integrity:** Strip institutional identifiers when routing off-campus and preserve foreign-key traceability (`candidate_audits` -> `ast_verifications` -> `skills_passports`).

## Brand Commitments

- **Brand voice:** Staff Systems Engineer / Clinical Telemetry Console — direct, empirical, high-signal, and zero-fluff, stating exact mechanisms and measured numbers rather than vague encouragement or AI hype buzzwords.
- **Visual & UX commitments (binding):** High-contrast dark-mode engineering workstation ("Obsidian Telemetry Deck") with strict semantic color mapping, monospace data/telemetry, zero pseudo-quantification or fake charts, and explicit system states (`AST_VERIFIED_ORIGINAL_CODEBASE`, `BOILERPLATE_DETECTED`).

## Evidence on Hand

- Live full-stack implementation in `C:\Users\HP\Desktop\mini\work` (`database.py`, `nlp_service_upgrade.py`, `server.ts`, `src/App.tsx`, `sovereign_engine.db`).
- **Absences:** No external production user analytics or third-party testimonials exist; future work must not fabricate metrics, dummy charts, or testimonials.

## Product Principles

1. **Execution over claims:** Every credential must be backed by verified non-boilerplate code, never resume keyword stuffing.
2. **Local-first sovereignty:** Core analysis, AST parsing, and persistence run locally with zero paid API dependencies.
3. **Empirical transparency:** Surface exact system states, L2 distances, AST metrics, and relational SQLite records rather than opaque scores.
4. **Anti-predatory access:** Keep all remediation paths free, open-source, and focused on real production engineering constraints.
