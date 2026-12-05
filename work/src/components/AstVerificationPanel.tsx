import React, { useEffect, useState } from 'react';
import { AstVerificationResult, CandidateProfile, CorporateTarget } from '../types';
import { ShieldCheck, Code2, AlertTriangle, CheckCircle2, Link2, Loader2, KeyRound } from 'lucide-react';

interface AstVerificationPanelProps {
  activeAuditId: number | null;
  candidate: CandidateProfile;
  target: CorporateTarget;
  deficitTokens: string[];
  initialCode?: string | null;
  latestAstResult: AstVerificationResult | null;
  onAstComplete: (result: AstVerificationResult) => void;
  onOpenPassport: () => void;
  onOpenDbInspector: () => void;
}

const SAMPLE_ORIGINAL_PYTHON = `import asyncio
import hashlib
from dataclasses import dataclass

@dataclass
class SettlementEvent:
    tx_id: str
    amount_paise: int
    idempotency_key: str

class IdempotentKafkaConsumer:
    def __init__(self, node_id: str) -> None:
        self.node_id = node_id
        self.seen_keys: set[str] = set()

    async def process_batch(self, events: list[SettlementEvent]) -> dict[str, int]:
        committed = 0
        skipped = 0
        for evt in events:
            digest = hashlib.sha256(evt.idempotency_key.encode()).hexdigest()
            if digest in self.seen_keys:
                skipped += 1
                continue
            await asyncio.sleep(0.001)
            self.seen_keys.add(digest)
            committed += 1
        return {"committed": committed, "skipped": skipped}
`;

const SAMPLE_BOILERPLATE_JS = `const [todos, setTodos] = useState([]);
function addTodo(text) {
  todos.push({ text });
}
function deleteTodo(index) {
  todos.splice(index, 1);
}`;

export const AstVerificationPanel: React.FC<AstVerificationPanelProps> = ({
  activeAuditId,
  candidate,
  target,
  deficitTokens,
  initialCode,
  latestAstResult,
  onAstComplete,
  onOpenPassport,
  onOpenDbInspector,
}) => {
  const [language, setLanguage] = useState<'python' | 'javascript' | 'typescript' | 'go' | 'java' | 'cpp'>('python');
  const [code, setCode] = useState(initialCode || SAMPLE_ORIGINAL_PYTHON);
  const [isValidating, setIsValidating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialCode) {
      setLanguage('python');
      setCode(initialCode);
    }
  }, [initialCode]);

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsValidating(true);

    try {
      const response = await fetch('/api/validate-code-ast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language,
          audit_id: activeAuditId,
          candidate_name: candidate.name,
          verified_tokens: candidate.skills,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || payload?.details || `HTTP ${response.status}`);
      }
      onAstComplete(payload as AstVerificationResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'AST verification failed');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="rounded-xl bg-white dark:bg-[#0f172a]/75 border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-indigo-700 dark:text-indigo-400 font-semibold mb-1">
            <Code2 className="w-3.5 h-3.5" />
            <span>Tree-Sitter CST/AST Structural Verification</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Code Originality Gate &amp; Auto-Passport Issuance
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-mono mt-1">
            Parses source code with Tree-Sitter, stores structural metrics in <code className="text-indigo-700 dark:text-indigo-300">ast_verifications</code>, and auto-mints a SHA-256 record in <code className="text-indigo-700 dark:text-indigo-300">skills_passports</code> on pass.
          </p>
        </div>

        <div className="shrink-0">
          {activeAuditId !== null ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700/60 text-xs font-mono font-semibold text-emerald-800 dark:text-emerald-300">
              <Link2 className="w-3.5 h-3.5" />
              <span>Linked to Audit #{activeAuditId} ({target.nodeId})</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-700/60 text-xs font-mono font-semibold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Standalone Mode (Run Resume Audit to link audit_id)</span>
            </span>
          )}
        </div>
      </div>

      <form onSubmit={handleValidate} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-mono text-slate-600 dark:text-slate-400">Grammar:</label>
            <select
              value={language}
              onChange={e => setLanguage(e.target.value as typeof language)}
              className="min-h-[44px] px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white focus-visible:outline-2 focus-visible:outline-indigo-600"
            >
              <option value="python">Python (tree-sitter-python)</option>
              <option value="typescript">TypeScript (tree-sitter-typescript)</option>
              <option value="javascript">JavaScript (tree-sitter-javascript)</option>
              <option value="go">Go (tree-sitter-go)</option>
              <option value="java">Java (tree-sitter-java)</option>
              <option value="cpp">C++ (tree-sitter-cpp)</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLanguage('python');
                setCode(SAMPLE_ORIGINAL_PYTHON);
              }}
              className="px-3 py-1.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-700/50 text-xs font-mono text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 transition-colors"
            >
              Load Original Async Architecture
            </button>
            <button
              type="button"
              onClick={() => {
                setLanguage('javascript');
                setCode(SAMPLE_BOILERPLATE_JS);
              }}
              className="px-3 py-1.5 rounded-md bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-700/50 text-xs font-mono text-rose-800 dark:text-rose-300 hover:bg-rose-100 transition-colors"
            >
              Load Boilerplate Sample (Reject Demo)
            </button>
          </div>
        </div>

        <textarea
          rows={12}
          value={code}
          onChange={e => setCode(e.target.value)}
          spellCheck={false}
          placeholder="Paste implementation code targeting your deficit tokens..."
          className="w-full p-4 rounded-lg bg-slate-950 text-emerald-200 border border-slate-800 font-mono text-xs leading-relaxed focus-visible:outline-2 focus-visible:outline-indigo-500"
        />

        {deficitTokens.length > 0 && (
          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Active Deficit Focus: {deficitTokens.join(', ')}
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-mono text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={isValidating || !code.trim()}
          className="px-5 py-2.5 min-h-[42px] rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-mono font-semibold inline-flex items-center gap-2 transition-colors shadow-xs"
        >
          {isValidating ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
          <span>{isValidating ? 'Parsing AST...' : 'Validate Code with Tree-Sitter AST'}</span>
        </button>
      </form>

      {latestAstResult && (
        <div
          className={`p-5 rounded-lg border space-y-4 ${
            latestAstResult.status === 'AST_VERIFIED_ORIGINAL_CODEBASE'
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700/60'
              : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-700/60'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <div className="flex items-center gap-2 font-bold">
              {latestAstResult.status === 'AST_VERIFIED_ORIGINAL_CODEBASE' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              )}
              <span className="text-slate-900 dark:text-white">{latestAstResult.status}</span>
            </div>
            <span className="text-slate-600 dark:text-slate-300">
              Verification #{latestAstResult.verification_id} · Plagiarism Score: <strong>{latestAstResult.plagiarism_score}%</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500">AST Nodes</div>
              <div className="font-bold text-slate-900 dark:text-white">{latestAstResult.structural_metrics.total_nodes}</div>
            </div>
            <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500">Max Tree Depth</div>
              <div className="font-bold text-slate-900 dark:text-white">{latestAstResult.structural_metrics.max_depth}</div>
            </div>
            <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500">Functions / Classes</div>
              <div className="font-bold text-slate-900 dark:text-white">
                {latestAstResult.structural_metrics.function_count} / {latestAstResult.structural_metrics.class_count}
              </div>
            </div>
            <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500">Signature Match</div>
              <div className="font-bold text-slate-900 dark:text-white truncate">{latestAstResult.matched_signature}</div>
            </div>
          </div>

          {latestAstResult.passport_id && (
            <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700/60 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  <KeyRound className="w-4 h-4" />
                  <span>SHA-256 Skills Passport Automatically Issued</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onOpenPassport}
                    className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-mono font-semibold"
                  >
                    View Skills Passport
                  </button>
                  <button
                    type="button"
                    onClick={onOpenDbInspector}
                    className="px-3 py-1 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-mono font-semibold"
                  >
                    Inspect SQLite DB
                  </button>
                </div>
              </div>
              <div className="text-xs font-mono break-all text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 p-2.5 rounded border border-slate-200 dark:border-slate-800">
                passport_id: {latestAstResult.passport_id}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
