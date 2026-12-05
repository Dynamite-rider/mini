import React from 'react';
import { CorporateTarget, ResumeAuditResult } from '../types';
import { Route, CheckCircle2, Terminal, ArrowRight, Link2, Layers } from 'lucide-react';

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
    milestone: 'Async API Gateway & Pydantic Validation',
    deliverable: 'Build a FastAPI webhook service with lifespan connection pooling and strict idempotency keys.',
    verificationGate: 'Async endpoints + structured error handlers verified by Tree-Sitter AST',
  },
  Docker: {
    milestone: 'Multi-Stage Containerization',
    deliverable: 'Author a non-root multi-stage Dockerfile with healthchecks and <150MB runtime image.',
    verificationGate: 'Deterministic container manifest + zero hardcoded secrets',
  },
  Kafka: {
    milestone: 'Idempotent Event Stream Consumer',
    deliverable: 'Implement partitioned Kafka producer/consumer with manual offset commits and dead-letter queue.',
    verificationGate: 'Retry/backoff loop + consumer group handler parsed in AST',
  },
  'CI/CD Pipeline': {
    milestone: 'Automated Lint, Test & Build Gate',
    deliverable: 'Configure GitHub Actions workflow running unit tests, type checks, and container build.',
    verificationGate: 'Pipeline stage definitions + automated test entrypoint',
  },
  PostgreSQL: {
    milestone: 'Transactional Ledger & Indexing',
    deliverable: 'Design normalized schema with composite B-Tree indexes and SELECT FOR UPDATE safety.',
    verificationGate: 'Parameterized SQL queries + transaction rollback guard',
  },
  Kubernetes: {
    milestone: 'HPA Autoscaling & Readiness Probes',
    deliverable: 'Define Deployment, HPA, and PodDisruptionBudget manifests for zero-downtime rollouts.',
    verificationGate: 'Resource limits + liveness/readiness probes configured',
  },
  Go: {
    milestone: 'Worker Pool & Context Cancellation',
    deliverable: 'Write bounded goroutine worker pool with context.WithTimeout and graceful shutdown.',
    verificationGate: 'Select/channel concurrency primitives verified in AST',
  },
  Redis: {
    milestone: 'Distributed Rate Limiter & Cache',
    deliverable: 'Implement sliding-window rate limiter using atomic Redis Lua / pipeline commands.',
    verificationGate: 'TTL eviction + cache-aside fallback logic',
  },
  Java: {
    milestone: 'Concurrent Service & CompletableFuture Pipeline',
    deliverable: 'Build non-blocking Java service with thread-safe bounded queues and metrics.',
    verificationGate: 'Class hierarchy + exception handling verified in AST',
  },
  'Distributed Systems': {
    milestone: 'Consensus, Leases & Backpressure',
    deliverable: 'Implement token-bucket backpressure and lease-based leader coordination.',
    verificationGate: 'State machine transitions + fault-injection test cases',
  },
  Microservices: {
    milestone: 'Circuit Breaker & Outbox Pattern',
    deliverable: 'Wire transactional outbox publisher with circuit breaker around downstream RPCs.',
    verificationGate: 'Bounded retry + state transition logic',
  },
  Linux: {
    milestone: 'Socket Tuning & Process Observability',
    deliverable: 'Add systemd unit, cgroup resource bounds, and structured fd/memory telemetry.',
    verificationGate: 'Signal handling (SIGTERM) + structured process metrics',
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
    <div className="rounded-xl bg-white dark:bg-[#0f172a]/75 border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-indigo-700 dark:text-indigo-400 font-semibold mb-1">
            <Route className="w-3.5 h-3.5" />
            <span>Pre-Populated Remediation Roadmap</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Deficit Closure Sprint · {latestAudit?.company || target.company} ({latestAudit?.matched_node_id || target.nodeId})
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-mono mt-1">
            Dynamically populated from your active deficit vector ({deficitTokens.length} missing token{deficitTokens.length === 1 ? '' : 's'}) and linked to SQLite Audit State.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {activeAuditId !== null ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700/60 text-xs font-mono font-semibold text-emerald-800 dark:text-emerald-300">
              <Link2 className="w-3.5 h-3.5" />
              <span>Active SQLite Audit #{activeAuditId}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={onRunAuditFirst}
              className="px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/60 text-xs font-mono font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-100 transition-colors"
            >
              No SQLite Audit Linked · Run Audit in Matrix
            </button>
          )}
        </div>
      </div>

      {deficitTokens.length === 0 ? (
        <div className="p-6 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-center space-y-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
          <div className="text-sm font-bold text-slate-900 dark:text-white font-mono">
            Zero Deficit Tokens Remaining for {latestAudit?.matched_node_id || target.nodeId}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-mono max-w-xl mx-auto">
            Your vector covers all required tokens. Proceed directly to Tree-Sitter AST Verification to mint your SHA-256 Skills Passport.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {deficitTokens.map((token, idx) => {
            const plan = TOKEN_PLAYBOOK[token] || {
              milestone: `${token} Production Architecture`,
              deliverable: `Implement a benchmarked ${token} module integrated into ${target.nodeId} architecture.`,
              verificationGate: `Tree-Sitter structural complexity & non-boilerplate check`,
            };
            return (
              <div
                key={token}
                className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-indigo-700 dark:text-indigo-400">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Sprint {idx + 1}: {token}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                    Deficit Token
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{plan.milestone}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{plan.deliverable}</p>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                  Gate: {plan.verificationGate}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="p-4 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs font-mono text-slate-700 dark:text-slate-300">
          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Terminal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Next Step: Prove Original Implementation via Tree-Sitter AST</span>
          </div>
          <div className="mt-0.5 text-slate-600 dark:text-slate-400">
            Passing AST verification auto-mints a SHA-256 <code className="text-indigo-700 dark:text-indigo-300">passport_id</code> in SQLite <code className="text-indigo-700 dark:text-indigo-300">skills_passports</code>.
          </div>
        </div>
        <button
          type="button"
          onClick={onProceedToAst}
          className="px-4 py-2.5 min-h-[42px] rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 shadow-xs"
        >
          <span>Verify Code with Tree-Sitter AST</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
