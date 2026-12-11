import React, { useEffect, useState } from 'react';
import { AstVerificationResult, CandidateProfile, CorporateTarget } from '../types';
import {
  ShieldCheck,
  Code2,
  AlertTriangle,
  CheckCircle2,
  Link2,
  Loader2,
  KeyRound,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';

interface AstVerificationPanelProps {
  activeAuditId: number | null;
  candidate: CandidateProfile;
  target: CorporateTarget;
  deficitTokens: string[];
  initialCode?: string | null;
  latestAstResult: AstVerificationResult | null;
  onAstComplete: (result: AstVerificationResult) => void;
  onOpenPassport?: () => void;
  onOpenDbInspector: () => void;
  onOpenResumeCheck: () => void;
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

function formatAstStatusLabel(status: string): string {
  if (status === 'AST_VERIFIED_ORIGINAL_CODEBASE') return 'Original Code Verified';
  if (status === 'BOILERPLATE_DETECTED' || status === 'PLAGIARISM_MUTATION_REQUIRED') {
    return 'Common Template Detected';
  }
  if (status === 'AST_SYNTAX_ERROR') return 'Syntax Issue Found';
  return status;
}

export const AstVerificationPanel: React.FC<AstVerificationPanelProps> = ({
  activeAuditId,
  candidate,
  target,
  deficitTokens,
  initialCode,
  latestAstResult,
  onAstComplete,
  onOpenDbInspector,
  onOpenResumeCheck,
}) => {
  const [language, setLanguage] = useState<'python' | 'javascript' | 'typescript' | 'go' | 'java' | 'cpp'>('python');
  const [code, setCode] = useState(initialCode || SAMPLE_ORIGINAL_PYTHON);
  const [isValidating, setIsValidating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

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
      setErrorMsg(err instanceof Error ? err.message : 'Unable to check code right now. Please try again.');
    } finally {
      setIsValidating(false);
    }
  };

  const isVerified = latestAstResult?.status === 'AST_VERIFIED_ORIGINAL_CODEBASE';

  return (
    <section className="rounded-xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2DED5] dark:border-[#272724]">
        <div className="space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#0C0C0B] dark:text-[#F4F1EA] tracking-[-0.025em]">
            Code Originality Check
          </h1>
          <p className="text-sm text-[#57554E] dark:text-[#A19E95] max-w-2xl leading-relaxed">
            Checks your code structure to rule out copy-paste templates and issues a verified SHA-256 profile when it passes.
          </p>
        </div>

        <div className="shrink-0">
          {activeAuditId !== null ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono font-medium text-emerald-700 dark:text-emerald-400">
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Linked to Resume Check #{activeAuditId} ({target.company})</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={onOpenResumeCheck}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-[#F4F1EA]/60 dark:bg-[#1C1C19] text-xs font-medium text-[#0C0C0B] dark:text-[#F4F1EA] hover:bg-[#E2DED5]/50 dark:hover:bg-[#272724] transition-colors"
            >
              <span>Run Step 1 first to link a Resume Check</span>
            </button>
          )}
        </div>
      </div>

      {activeAuditId === null && (
        <div className="p-4 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] text-sm text-[#57554E] dark:text-[#A19E95]">
          You can test your code right now without a linked resume check, or run <strong className="text-[#0C0C0B] dark:text-[#F4F1EA]">1. Resume Check</strong> first to attach the result to your target role.
        </div>
      )}

      <form onSubmit={handleValidate} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <label htmlFor="ast-language-select" className="text-sm font-medium text-[#57554E] dark:text-[#A19E95]">
              Language
            </label>
            <select
              id="ast-language-select"
              value={language}
              onChange={e => setLanguage(e.target.value as typeof language)}
              className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] text-sm font-mono text-[#0C0C0B] dark:text-[#F4F1EA] focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
            >
              <option value="python">Python</option>
              <option value="typescript">TypeScript</option>
              <option value="javascript">JavaScript</option>
              <option value="go">Go</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLanguage('python');
                setCode(SAMPLE_ORIGINAL_PYTHON);
              }}
              className="px-3.5 py-2 min-h-[44px] rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-[#F4F1EA]/60 dark:bg-[#1C1C19] text-xs font-medium text-[#0C0C0B] dark:text-[#F4F1EA] hover:bg-[#E2DED5]/50 dark:hover:bg-[#272724] transition-colors"
            >
              Load Original Python Sample
            </button>
            <button
              type="button"
              onClick={() => {
                setLanguage('javascript');
                setCode(SAMPLE_BOILERPLATE_JS);
              }}
              className="px-3.5 py-2 min-h-[44px] rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-[#F4F1EA]/60 dark:bg-[#1C1C19] text-xs font-medium text-[#0C0C0B] dark:text-[#F4F1EA] hover:bg-[#E2DED5]/50 dark:hover:bg-[#272724] transition-colors"
            >
              Load Common Template Sample
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="ast-code-editor" className="sr-only">
            Source Code Editor
          </label>
          <textarea
            id="ast-code-editor"
            rows={12}
            value={code}
            onChange={e => setCode(e.target.value)}
            spellCheck={false}
            placeholder="Paste your project code here..."
            className="w-full p-4 rounded-lg bg-[#0C0C0B] text-[#F4F1EA] border border-[#272724] font-mono text-xs leading-relaxed focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
          />
        </div>

        {deficitTokens.length > 0 && (
          <div className="text-xs font-mono text-[#57554E] dark:text-[#A19E95]">
            Missing skills in focus: {deficitTokens.join(', ')}
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30 text-sm text-rose-700 dark:text-rose-400">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={isValidating || !code.trim()}
            className={
              isVerified
                ? 'px-5 py-2.5 min-h-[44px] rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-[#F4F1EA]/60 dark:bg-[#1C1C19] text-[#0C0C0B] dark:text-[#F4F1EA] hover:bg-[#E2DED5]/50 dark:hover:bg-[#272724] disabled:opacity-60 text-sm font-medium inline-flex items-center gap-2 transition-colors'
                : 'px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white disabled:opacity-60 text-sm font-medium inline-flex items-center gap-2 transition-colors'
            }
          >
            {isValidating ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <ShieldCheck className="w-4 h-4" aria-hidden="true" />}
            <span>{isValidating ? 'Checking Code...' : isVerified ? 'Re-Verify Code' : 'Verify Code'}</span>
          </button>

          {isVerified && (
            <button
              type="button"
              onClick={onOpenDbInspector}
              className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <span>View Saved Records</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      {latestAstResult && (
        <div
          className={`p-5 rounded-lg border space-y-4 ${
            isVerified
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : 'bg-rose-500/10 border-rose-500/30'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-base font-semibold">
              {isVerified ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              )}
              <span className="text-[#0C0C0B] dark:text-[#F4F1EA]">
                {formatAstStatusLabel(latestAstResult.status)}
              </span>
            </div>
            <span className="text-sm font-mono text-[#57554E] dark:text-[#A19E95]">
              Template similarity: <strong className="text-[#0C0C0B] dark:text-[#F4F1EA]">{latestAstResult.plagiarism_score}%</strong>
            </span>
          </div>

          {latestAstResult.passport_id && (
            <div className="space-y-2 pt-2 border-t border-[#E2DED5] dark:border-[#272724]">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>Verified Profile Saved (SHA-256 ID)</span>
              </div>
              <div className="text-xs font-mono break-all text-[#0C0C0B] dark:text-[#F4F1EA] bg-white dark:bg-[#0C0C0B] p-3 rounded border border-[#E2DED5] dark:border-[#272724]">
                {latestAstResult.passport_id}
              </div>
            </div>
          )}

          {/* Collapsible Technical Details Drawer */}
          <div className="pt-2 border-t border-[#E2DED5] dark:border-[#272724]">
            <button
              type="button"
              onClick={() => setShowTechnicalDetails(prev => !prev)}
              aria-expanded={showTechnicalDetails}
              className="inline-flex items-center gap-2 min-h-[44px] text-xs font-medium text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA] transition-colors"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showTechnicalDetails ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
              <span>Technical Details (Tree-Sitter AST Metrics &amp; Status Code)</span>
            </button>

            {showTechnicalDetails && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-lg bg-white dark:bg-[#0C0C0B] border border-[#E2DED5] dark:border-[#272724] text-xs font-mono">
                <div>
                  <div className="text-[#57554E] dark:text-[#A19E95]">Raw Status</div>
                  <div className="font-semibold text-[#0C0C0B] dark:text-[#F4F1EA] break-all">{latestAstResult.status}</div>
                </div>
                <div>
                  <div className="text-[#57554E] dark:text-[#A19E95]">AST Nodes</div>
                  <div className="font-semibold text-[#0C0C0B] dark:text-[#F4F1EA]">{latestAstResult.structural_metrics.total_nodes}</div>
                </div>
                <div>
                  <div className="text-[#57554E] dark:text-[#A19E95]">Max Depth / Fns</div>
                  <div className="font-semibold text-[#0C0C0B] dark:text-[#F4F1EA]">
                    {latestAstResult.structural_metrics.max_depth} / {latestAstResult.structural_metrics.function_count}
                  </div>
                </div>
                <div>
                  <div className="text-[#57554E] dark:text-[#A19E95]">Fingerprint</div>
                  <div className="font-semibold text-[#0C0C0B] dark:text-[#F4F1EA]">{latestAstResult.structural_metrics.ast_fingerprint}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
