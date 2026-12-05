import React from 'react';
import { CorporateTarget, ResumeAuditResult } from '../types';
import { CheckCircle2, ArrowRight, Link2 } from 'lucide-react';

interface RemediationRoadmapProps {
  activeAuditId: number | null;
  latestAudit: ResumeAuditResult | null;
  deficitTokens: string[];
  target: CorporateTarget;
  onProceedToAst: () => void;
  onRunAuditFirst: () => void;
}

const TOKEN_PLAYBOOK: Record<string, { milestone: string; deliverable: string; verificationGate: string }> = {
  FastAPI: {
    milestone: 'Async API Gateway & Request Validation',
    deliverable: 'Build a FastAPI webhook service with connection pooling and idempotency keys.',
    verificationGate: 'Async endpoints and structured error handlers',
  },
  Docker: {
    milestone: 'Multi-Stage Containerization',
    deliverable: 'Write a non-root multi-stage Dockerfile with healthchecks and a lean runtime image.',
    verificationGate: 'Deterministic container setup with zero hardcoded secrets',
  },
  Kafka: {
    milestone: 'Idempotent Event Stream Consumer',
    deliverable: 'Implement a partitioned Kafka producer and consumer with manual offset commits.',
    verificationGate: 'Retry/backoff loop and consumer group handling',
  },
  'CI/CD Pipeline': {
    milestone: 'Automated Lint, Test & Build Workflow',
    deliverable: 'Configure GitHub Actions to run tests, type checks, and container builds automatically.',
    verificationGate: 'Pipeline stage definitions and automated test entrypoint',
  },
  PostgreSQL: {
    milestone: 'Transactional Schema & Indexing',
    deliverable: 'Design a normalized schema with composite indexes and row-level locking.',
    verificationGate: 'Parameterized queries and transaction rollback handling',
  },
  Kubernetes: {
    milestone: 'Autoscaling & Readiness Probes',
    deliverable: 'Define Deployment, HPA, and PodDisruptionBudget manifests for zero-downtime rollouts.',
    verificationGate: 'Resource limits and liveness/readiness probes',
  },
  Go: {
    milestone: 'Worker Pool & Context Cancellation',
    deliverable: 'Write a bounded goroutine worker pool with timeouts and graceful shutdown.',
    verificationGate: 'Channel and select concurrency patterns',
  },
  Redis: {
    milestone: 'Distributed Rate Limiter & Cache',
    deliverable: 'Implement a sliding-window rate limiter using atomic Redis commands.',
    verificationGate: 'TTL eviction and cache-aside fallback logic',
  },
  Java: {
    milestone: 'Concurrent Service & Future Pipeline',
    deliverable: 'Build a non-blocking Java service with bounded queues and structured metrics.',
    verificationGate: 'Class structure and exception handling',
  },
  'Distributed Systems': {
    milestone: 'Consensus, Leases & Backpressure',
    deliverable: 'Implement token-bucket backpressure and lease-based coordination.',
    verificationGate: 'State transitions and fault-handling tests',
  },
  Microservices: {
    milestone: 'Circuit Breaker & Outbox Pattern',
    deliverable: 'Wire a transactional outbox publisher with circuit breakers for downstream calls.',
    verificationGate: 'Bounded retry and state transition logic',
  },
  Linux: {
    milestone: 'Socket Tuning & Process Observability',
    deliverable: 'Add a systemd unit, resource limits, and structured memory telemetry.',
    verificationGate: 'Graceful SIGTERM handling and process telemetry',
  },
};

export const RemediationRoadmap: React.FC<RemediationRoadmapProps> = ({
  activeAuditId,
  latestAudit,
  deficitTokens,
  target,
  onProceedToAst,
  onRunAuditFirst,
}) => {
  return (
    <section className="rounded-xl bg-white dark:bg-[#090F1E] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Your Build Plan for {latestAudit?.company || target.company}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Focus on these {deficitTokens.length} missing skill{deficitTokens.length === 1 ? '' : 's'} using free, original engineering tasks below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {activeAuditId !== null ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-800 dark:text-emerald-300">
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Linked to Resume Check #{activeAuditId}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={onRunAuditFirst}
              className="px-3.5 py-2 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Link a Resume Check in Step 1
            </button>
          )}
        </div>
      </div>

      {deficitTokens.length === 0 ? (
        <div className="p-6 rounded-lg bg-emerald-50/70 dark:bg-[#0F172A] border border-emerald-200 dark:border-emerald-800/60 text-center space-y-3">
          <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400 mx-auto" aria-hidden="true" />
          <div className="text-base font-semibold text-slate-900 dark:text-white">
            No missing skills left for {latestAudit?.company || target.company}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
            Your resume covers every listed skill for this role. Generate or submit your code below to earn your Verified Profile.
          </p>
          <button
            type="button"
            onClick={onProceedToAst}
            className="px-4 py-2.5 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-2 transition-colors"
          >
            <span>Go to Step 3: Verify Code</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {deficitTokens.map((token, idx) => {
            const plan = TOKEN_PLAYBOOK[token] || {
              milestone: `${token} Production Module`,
              deliverable: `Build a benchmarked ${token} module tailored to ${target.company}.`,
              verificationGate: 'Original structure checked for boilerplate templates',
            };
            return (
              <div
                key={token}
                className="p-5 rounded-lg bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                    Task {idx + 1}: {token}
                  </span>
                  <span className="px-2 py-0.5 rounded text-xs bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                    Missing Skill
                  </span>
                </div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">{plan.milestone}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{plan.deliverable}</p>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-emerald-700 dark:text-emerald-400">
                  Check goal: {plan.verificationGate}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
