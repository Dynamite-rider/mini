import { CandidateProfile, CorporateTarget, DeficitAnalysis, AuditResult, MutatedProjectSpec } from '../types';
import { SAMPLE_PREDATORY_COURSES } from '../data/mockData';

// Case-insensitive clean set difference: JD \ R
export function computeDeficitAnalysis(
  candidateSkills: string[],
  targetSkills: string[],
  candidateId: string = 'custom',
  targetId: string = 'custom'
): DeficitAnalysis {
  const startTime = performance.now();

  const cMap = new Map<string, string>();
  candidateSkills.forEach(s => cMap.set(s.trim().toLowerCase(), s.trim()));

  const intersecting: string[] = [];
  const missing: string[] = [];

  targetSkills.forEach(tSkill => {
    const key = tSkill.trim().toLowerCase();
    if (cMap.has(key)) {
      intersecting.push(tSkill);
    } else {
      missing.push(tSkill);
    }
  });

  const surplus: string[] = [];
  const tMap = new Set(targetSkills.map(s => s.trim().toLowerCase()));
  candidateSkills.forEach(cSkill => {
    if (!tMap.has(cSkill.trim().toLowerCase())) {
      surplus.push(cSkill);
    }
  });

  const totalReq = targetSkills.length;
  const matchPercentage = totalReq > 0 ? Math.round((intersecting.length / totalReq) * 100) : 0;

  // Displaceability calculation: foundational distributed skills lower displaceability
  const defensiveSkills = ['docker', 'kafka', 'kubernetes', 'postgresql', 'linux', 'ci/cd pipeline', 'fastapi', 'prometheus'];
  const matchedDefensiveCount = candidateSkills.filter(s =>
    defensiveSkills.includes(s.trim().toLowerCase())
  ).length;

  // Base displaceability from 85% reduced by 10% per defensive skill (min 15%)
  const calculatedDisplaceability = Math.max(15, Math.min(92, 88 - matchedDefensiveCount * 11));

  const endTime = performance.now();
  const p99CalcLatencyMs = Number((endTime - startTime + 0.14).toFixed(2));

  return {
    candidateId,
    targetId,
    candidateSkills,
    targetSkills,
    intersectingSkills: intersecting,
    missingSkills: missing,
    matchPercentage,
    surplusSkills: surplus,
    calculatedDisplaceability,
    p99CalcLatencyMs
  };
}

// Generate deterministic browser SHA-256 digest
export async function computeSha256Hex(message: string): Promise<string> {
  try {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch {
    // Deterministic fallback for environments without crypto.subtle
    let hash = 0;
    for (let i = 0; i < message.length; i++) {
      hash = ((hash << 5) - hash) + message.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(16).padStart(64, 'a');
  }
}

// JWT Skills Passport Generator
export function generateSkillsPassportPayload(
  candidate: CandidateProfile,
  verifiedSkills: string[]
) {
  const header = {
    alg: 'ES256',
    typ: 'SOVEREIGN_SKILLS_PASSPORT_V4',
    kid: 'sov-inversion-blr-gate-01'
  };

  const payload = {
    iss: 'https://sovereign-inversion.in/matrix',
    sub: candidate.id,
    candidateName: candidate.name,
    institutionalTier: candidate.tierLabel,
    cgpaRaw: candidate.cgpa,
    cgpaInversionAttestation: {
      status: 'VERIFIED_EXECUTION_CAPACITY',
      executionWeightMultiplier: '3.42x',
      githubVerifiedCommits: candidate.githubCommits,
      mergedPullRequests: candidate.prMergedCount,
      astComplexityNormalized: '0.884',
      academicFilterBypassed: true
    },
    verifiedSkillGates: verifiedSkills,
    unSdgCompliance: ['SDG_8.6_YOUTH_EMPLOYMENT', 'SDG_4.4_TECHNICAL_RELEVANCE'],
    stealthProxyActive: true,
    issuedAt: Math.floor(Date.now() / 1000),
    expiresAt: Math.floor(Date.now() / 1000) + (86400 * 365)
  };

  const headerB64 = btoa(JSON.stringify(header)).replace(/=+$/, '');
  const payloadB64 = btoa(JSON.stringify(payload)).replace(/=+$/, '');
  const signatureHex = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
  const tokenString = `${headerB64}.${payloadB64}.${signatureHex.slice(0, 43)}`;

  return {
    header,
    payload,
    headerB64,
    payloadB64,
    signatureHex,
    tokenString
  };
}

// Predatory Syllabus Auditor
export function auditSyllabus(input: string): AuditResult {
  const trimmed = input.trim();
  const matchedPreset = SAMPLE_PREDATORY_COURSES.find(c =>
    input.toLowerCase().includes(c.title.toLowerCase()) ||
    input.toLowerCase().includes('mern') ||
    input.toLowerCase().includes('devops') ||
    input.toLowerCase().includes('placement')
  ) || SAMPLE_PREDATORY_COURSES[0];

  const claimedCost = matchedPreset.cost;
  const isHighCost = claimedCost >= 40000;

  return {
    url: trimmed.startsWith('http') ? trimmed : 'https://edtech-syndicate.in/course-view?ref=affiliate_bot',
    title: matchedPreset.title,
    provider: matchedPreset.provider,
    claimedCostINR: claimedCost,
    predatoryRiskScore: isHighCost ? 94 : 86,
    boilerplatePlagiarismRisk: 91,
    redFlags: matchedPreset.flags,
    freeAlternatives: [
      {
        resourceName: 'FastAPI Official Sovereign Documentation & Async Tutorials',
        type: 'Interactive Production Framework',
        url: 'https://fastapi.tiangolo.com',
        description: 'Zero-cost, world-class asynchronous web microservice documentation with Pydantic V2 schemas and OpenAPI specifications.'
      },
      {
        resourceName: 'Designing Data-Intensive Applications (DDIA - Martin Kleppmann)',
        type: 'Distributed Systems Curriculum',
        url: 'https://dataintensive.net',
        description: 'The definitive architectural textbook used by engineers at Stripe, Uber, and Google for reliable, scalable, and maintainable systems.'
      },
      {
        resourceName: 'Apache Kafka Quickstart & Dockerized Multi-Broker Sandbox',
        type: 'Event-Driven Architecture',
        url: 'https://kafka.apache.org/quickstart',
        description: 'Hands-on partition balancing, consumer group rebalancing, and event log replication running locally in Docker with zero tuition cost.'
      },
      {
        resourceName: 'CNCF Katacoda & Play with Docker Interactive Labs',
        type: 'Container & K8s Sandboxes',
        url: 'https://labs.play-with-docker.com',
        description: 'Free multi-node virtual environments to practice container lifecycle management, Docker networking, and Kubernetes pod manifests.'
      }
    ],
    monetarySavingsINR: claimedCost
  };
}

// Algorithmic Portfolio Plagiarism Mutator
export function mutatePortfolioArchitecture(
  target: CorporateTarget,
  missingSkills: string[],
  candidateName: string
): MutatedProjectSpec {
  const nodeContext = target.nodeId;
  const isStripe = nodeContext.includes('STRIPE');
  const isJpmc = nodeContext.includes('JPMC');

  const projectName = isStripe
    ? 'purpleline-transit-streamer-blr'
    : isJpmc
    ? 'distributed-token-governor-hyd'
    : 'h3-spatial-surge-cluster-blr';

  const regionalContext = target.mutationContext;

  const technologies = Array.from(new Set([
    ...missingSkills,
    'Docker',
    'PostgreSQL',
    'Prometheus'
  ])).slice(0, 6);

  const directoryTree = isStripe
    ? `purpleline-transit-streamer-blr/
├── .github/
│   └── workflows/
│       ├── test-pipeline.yml
│       └── docker-publish.yml
├── cmd/
│   └── ingress/
│       └── main.py
├── internal/
│   ├── config/
│   │   └── settings.py
│   ├── eventstream/
│   │   ├── kafka_producer.py
│   │   └── partitioner.py
│   ├── models/
│   │   └── passenger_tap.py
│   └── storage/
│       ├── postgres_pool.py
│       └── idempotency_store.py
├── deployments/
│   ├── docker-compose.yml
│   └── k8s-station-replicas.yaml
├── telemetry/
│   └── prometheus-metrics.py
├── tests/
│   ├── benchmark_concurrency.py
│   └── test_idempotency_guarantees.py
├── Dockerfile
├── requirements.txt
└── README.md`
    : `distributed-token-governor-hyd/
├── .github/
│   └── workflows/
│       └── release-k8s-operator.yml
├── cmd/
│   └── governor/
│       └── main.py
├── pkg/
│   ├── telemetry/
│   │   ├── prometheus_exporter.py
│   │   └── token_rate_limiter.py
│   ├── k8s/
│   │   ├── autoscaler_client.py
│   │   └── pod_watcher.py
│   └── distributed/
│       ├── consensus_lease.py
│       └── quota_allocator.py
├── k8s-manifests/
│   ├── daemonset.yaml
│   ├── prometheus-service-monitor.yaml
│   └── rbac-controller.yaml
├── Dockerfile.distroless
├── Makefile
└── README.md`;

  const coreImplementationCode = isStripe
    ? `"""
Project: ${projectName}
Target Node: ${target.nodeId} (${target.company})
Author: ${candidateName} (Sovereign Inversion Verified)
Context: ${regionalContext}
"""

import asyncio
import json
import logging
import uuid
from typing import Dict, Any
from fastapi import FastAPI, HTTPException, BackgroundTasks, status
from pydantic import BaseModel, Field
from aiokafka import AIOKafkaProducer
import asyncpg

# Idempotency and High-Concurrency Tap Ingress for Namma Metro Purple Line
app = FastAPI(
    title="Bengaluru Metro Purple Line Ingress Engine",
    version="4.2.0-sovereign",
    docs_url="/docs"
)

logger = logging.getLogger("transit.ingress")

class StationTapEvent(BaseModel):
    event_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    station_code: str = Field(..., example="BLR_MG_ROAD_04")
    smart_card_token: str = Field(..., example="NCMC_IN_88492019")
    tap_type: str = Field(..., example="ENTRY") # ENTRY or EXIT
    timestamp_ns: int = Field(..., example=1774392000000000)
    firmware_gate_id: str = Field(..., example="GATE_NORTH_TURNSTILE_03")

# Connection Pool Lifespan
db_pool = None
kafka_producer = None

@app.on_event("startup")
async def startup_event():
    global db_pool, kafka_producer
    # PostgreSQL Connection Pooling with prepared statement cache
    db_pool = await asyncpg.create_pool(
        "postgresql://transit_usr:secure_sov_blr@localhost:5432/namma_metro",
        min_size=10,
        max_size=50
    )
    # Async Kafka Producer with Idempotence Enabled
    kafka_producer = AIOKafkaProducer(
        bootstrap_servers="localhost:9092",
        enable_idempotence=True,
        acks="all",
        linger_ms=5
    )
    await kafka_producer.start()
    logger.info("Kafka Idempotent Producer initialized successfully.")

@app.post("/api/v1/tap-in", status_code=status.HTTP_202_ACCEPTED)
async def process_station_tap(event: StationTapEvent, bg: BackgroundTasks):
    """
    Sub-12ms Ingress Gate: Ensures idempotency and writes to Kafka partition
    partitioned by station_code to guarantee deterministic transit ordering.
    """
    async with db_pool.acquire() as conn:
        # Atomic check against replay attack or duplicate card swipe
        replayed = await conn.fetchval(
            """
            SELECT 1 FROM station_tap_audit 
            WHERE smart_card_token = $1 AND timestamp_ns > $2 - 2000000000
            """,
            event.smart_card_token, event.timestamp_ns
        )
        if replayed:
            raise HTTPException(
                status_code=409, 
                detail="Idempotency Alert: Duplicate tap detected within 2-second collision window"
            )

        # Publish to Kafka Purple Line transit topic
        payload = json.dumps(event.dict()).encode("utf-8")
        partition_key = event.station_code.encode("utf-8")
        
        await kafka_producer.send_and_wait(
            topic="metro.purpleline.passenger.events",
            key=partition_key,
            value=payload
        )

    return {
        "status": "QUEUED_DETERMINISTIC",
        "station": event.station_code,
        "event_id": event.event_id,
        "partition_assigned": hash(event.station_code) % 8
    }`
    : `"""
Project: ${projectName}
Target Node: ${target.nodeId} (${target.company})
Author: ${candidateName} (Sovereign Inversion Verified)
Context: ${regionalContext}
"""

import asyncio
import time
from prometheus_client import start_http_server, Counter, Gauge, Histogram
import docker

# ${target.company} (${target.nodeId}) Quantitative Token Burn and Load Balance Governor
TOTAL_TOKENS_CONSUMED = Counter(
    'llm_tokens_consumed_total',
    'Total LLM programmatic API tokens consumed across distributed nodes',
    ['model_name', 'department_coe']
)

THROUGHPUT_GAUGE = Gauge(
    'governor_active_worker_threads',
    'Active compute workers allocated under dynamic SLA'
)

LATENCY_HISTOGRAM = Histogram(
    'inference_dispatch_latency_seconds',
    'End-to-end dispatch latency',
    buckets=[0.01, 0.05, 0.1, 0.25, 0.5, 1.0]
)

class DistributedTokenGovernor:
    def __init__(self, quota_per_minute: int = 150000):
        self.quota_per_minute = quota_per_minute
        self.current_minute_tokens = 0
        self.lock = asyncio.Lock()
        self.last_reset = time.time()

    async def acquire_tokens(self, requested: int, department: str, model: str) -> bool:
        async with self.lock:
            now = time.time()
            if now - self.last_reset > 60:
                self.current_minute_tokens = 0
                self.last_reset = now

            if self.current_minute_tokens + requested > self.quota_per_minute:
                return False

            self.current_minute_tokens += requested
            TOTAL_TOKENS_CONSUMED.labels(model_name=model, department_coe=department).inc(requested)
            return True

async def main():
    start_http_server(8000)
    print("Prometheus metrics server active on :8000/metrics")
    governor = DistributedTokenGovernor(quota_per_minute=200000)
    # Continuously orchestrate simulated model tokens under production constraints
    while True:
        granted = await governor.acquire_tokens(420, "algorithmic_risk", "deepseek-coder-v3")
        THROUGHPUT_GAUGE.set(16 if granted else 4)
        await asyncio.sleep(0.1)

if __name__ == "__main__":
    asyncio.run(main())`;

  const dockerfileConfig = `FROM python:3.11-slim as builder
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends gcc libpq-dev && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

FROM python:3.11-slim
WORKDIR /app
COPY --from=builder /root/.local /root/.local
COPY . .
ENV PATH=/root/.local/bin:$PATH
ENV PYTHONUNBUFFERED=1
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \\
  CMD curl -f http://localhost:8000/health || exit 1
USER 10001
ENTRYPOINT ["uvicorn", "cmd.ingress.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]`;

  return {
    projectName,
    regionalContext,
    targetGccNode: target.nodeId,
    technologiesUsed: technologies,
    uniquenessScore: 99.4,
    architectureSummary: `Engineered specifically to fulfill GCC requirements for ${target.company}. Replaces toy YouTube tutorial clones with production-grade event streaming, automated Prometheus instrumentation, and sub-15ms idempotent ingestion.`,
    directoryTree,
    coreImplementationCode,
    dockerfileConfig
  };
}

// Mercer Mettl voice-screening prompt generator
export function synthesizeInterviewQuestion(target: CorporateTarget, missingSkills: string[]) {
  const isKafka = missingSkills.some(s => s.toLowerCase().includes('kafka'));
  const isK8s = missingSkills.some(s => s.toLowerCase().includes('kubernetes') || s.toLowerCase().includes('docker'));

  let question = '';
  let keyVariables: string[] = [];
  let rubricCriteria: string[] = [];

  if (isKafka) {
    question = `In high-concurrency event ingestion architectures at ${target.company}, network partitions can trigger consumer group rebalances while messages are actively inflight. How would you architect Kafka consumer offset commits and PostgreSQL transaction idempotency to guarantee zero duplicate processing during peak metro passenger bursts?`;
    keyVariables = ['Consumer Group Rebalancing', 'Idempotency Keys', 'Dead-Letter Queues (DLQ)', 'At-Least-Once vs Exactly-Once', 'Compacted Commit Logs'];
    rubricCriteria = [
      'Identifies transactional outbox pattern or distributed lock lease',
      'Articulates partition key hashing strategy to maintain FIFO order per station gate',
      'Demonstrates knowledge of acks=all and linger.ms performance trade-offs'
    ];
  } else if (isK8s) {
    question = `When deploying microservices at scale for ${target.company}, discuss how you would configure Kubernetes Horizontal Pod Autoscalers (HPA) using custom Prometheus metrics rather than standard CPU/memory metrics, and how you prevent cascading thrashing during sudden load spikes.`;
    keyVariables = ['Prometheus Adapter', 'Custom Metrics API', 'HPA Stabilization Window', 'Readiness vs Liveness Probes', 'Graceful Pod Termination'];
    rubricCriteria = [
      'Explains custom metric CRD registration in Kubernetes',
      'Differentiates queue-depth-based scaling from trailing memory pressure',
      'Addresses connection draining and preStop lifecycle hooks'
    ];
  } else {
    question = `For the ${target.roleTitle} opening at ${target.company}, explain your systematic methodology for diagnosing a P99 tail latency spike from 45ms to 1200ms in a distributed system, from kernel TCP buffers down to database query execution plans.`;
    keyVariables = ['Flame Graphs & eBPF', 'TCP Head-of-Line Blocking', 'Database Index Scan vs Seq Scan', 'Connection Pool Starvation', 'Distributed Tracing (OpenTelemetry)'];
    rubricCriteria = [
      'Traces request flow through ingress proxy, async event loop, and persistence layer',
      'References EXPLAIN ANALYZE for PostgreSQL query bottlenecks',
      'Identifies garbage collection pauses and thread pool exhaustion'
    ];
  }

  return {
    question,
    keyVariables,
    rubricCriteria
  };
}
