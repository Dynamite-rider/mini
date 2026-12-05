import React, { useState } from 'react';
import { CandidateProfile, CorporateTarget, ResumeAuditResult } from '../types';
import { FileText, Upload, Cpu, ArrowRight, Database, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

interface ResumeAuditPanelProps {
  selectedCandidate: CandidateProfile;
  targets: CorporateTarget[];
  selectedTarget: CorporateTarget;
  latestAudit: ResumeAuditResult | null;
  onAuditComplete: (result: ResumeAuditResult) => void;
  onOpenRoadmap: () => void;
}

export const ResumeAuditPanel: React.FC<ResumeAuditPanelProps> = ({
  selectedCandidate,
  targets,
  selectedTarget,
  latestAudit,
  onAuditComplete,
  onOpenRoadmap,
}) => {
  const [candidateName, setCandidateName] = useState(selectedCandidate.name);
  const [targetMode, setTargetMode] = useState<'auto' | string>(selectedTarget.nodeId);
  const [resumeText, setResumeText] = useState(
    `${selectedCandidate.name}: ${selectedCandidate.tierLabel} (${selectedCandidate.college}), CGPA ${selectedCandidate.cgpa}.\n` +
      `Core Technical Skills: ${selectedCandidate.skills.join(', ')}.\n` +
      `Engineering Experience: Built REST APIs, automated Git workflows (${selectedCandidate.githubCommits} commits, ${selectedCandidate.prMergedCount} merged PRs), and microservice prototypes.`
  );
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLoadCandidateSample = () => {
    setCandidateName(selectedCandidate.name);
    setPdfFile(null);
    setResumeText(
      `${selectedCandidate.name}: ${selectedCandidate.tierLabel} (${selectedCandidate.college}), CGPA ${selectedCandidate.cgpa}.\n` +
        `Core Technical Skills: ${selectedCandidate.skills.join(', ')}.\n` +
        `GitHub Output: ${selectedCandidate.githubCommits} commits across ${selectedCandidate.githubRepos} repositories (${selectedCandidate.prMergedCount} merged PRs).`
    );
  };

  const handleSubmitAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      let response: Response;
      if (pdfFile) {
        const formData = new FormData();
        formData.append('candidate_name', candidateName.trim() || selectedCandidate.name);
        formData.append('resume_text', resumeText.trim());
        if (targetMode !== 'auto') {
          formData.append('target_node_id', targetMode);
        }
        formData.append('resume_pdf', pdfFile);
        response = await fetch('/api/analyze-resume', {
          method: 'POST',
          body: formData,
        });
      } else {
        response = await fetch('/api/analyze-resume', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            candidate_name: candidateName.trim() || selectedCandidate.name,
            resume_text: resumeText.trim(),
            target_node_id: targetMode === 'auto' ? null : targetMode,
          }),
        });
      }

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || payload?.details || `HTTP ${response.status}`);
      }

      onAuditComplete(payload as ResumeAuditResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to run resume audit');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl bg-white dark:bg-[#0f172a]/80 border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-indigo-700 dark:text-indigo-400 font-semibold mb-1">
            <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
            <span>FAISS IndexHNSWFlat(384, 32) + SQLite Persistence</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Live Resume Audit &amp; GCC Semantic Matching
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Persists every audit into <code className="text-indigo-700 dark:text-indigo-300">candidate_audits</code> and returns an active <code className="text-indigo-700 dark:text-indigo-300">audit_id</code> for Roadmap &amp; AST Verification.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadCandidateSample}
          className="px-3 py-2 min-h-[38px] rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-mono text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
        >
          Sync From Selected Profile
        </button>
      </div>

      <form onSubmit={handleSubmitAudit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-400 mb-1">
              Candidate Name
            </label>
            <input
              type="text"
              value={candidateName}
              onChange={e => setCandidateName(e.target.value)}
              placeholder="e.g., Rahul Kumar"
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white focus-visible:outline-2 focus-visible:outline-indigo-600"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-400 mb-1">
              Benchmark Matching Mode
            </label>
            <select
              value={targetMode}
              onChange={e => setTargetMode(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white focus-visible:outline-2 focus-visible:outline-indigo-600"
            >
              <option value="auto">Auto-Match Nearest GCC (FAISS HNSW)</option>
              {targets.map(t => (
                <option key={t.nodeId} value={t.nodeId}>
                  Pin: {t.nodeId} ({t.company})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-400 mb-1">
              Optional PDF Resume
            </label>
            <label className="flex items-center gap-2 min-h-[40px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-700 dark:text-slate-300 cursor-pointer hover:border-indigo-500">
              <Upload className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span className="truncate">{pdfFile ? pdfFile.name : 'Attach .pdf (optional)'}</span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={e => setPdfFile(e.target.files?.[0] || null)}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-mono text-slate-600 dark:text-slate-400 mb-1">
            Resume Text / Skill &amp; Project Summary
          </label>
          <textarea
            rows={3}
            value={resumeText}
            onChange={e => setResumeText(e.target.value)}
            placeholder="Paste candidate resume text or technical projects..."
            className="w-full p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
          />
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-mono text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={isSubmitting || (!resumeText.trim() && !pdfFile)}
            className="px-4 py-2.5 min-h-[42px] rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-mono font-semibold inline-flex items-center gap-2 transition-colors shadow-xs"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            <span>{isSubmitting ? 'Running FAISS HNSW Audit...' : 'Run Persistent Resume Audit'}</span>
          </button>

          {latestAudit && (
            <button
              type="button"
              onClick={onOpenRoadmap}
              className="px-4 py-2.5 min-h-[42px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold inline-flex items-center gap-2 transition-colors shadow-xs"
            >
              <span>Open Remediation Roadmap (Audit #{latestAudit.audit_id})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      {latestAudit && (
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-emerald-200 dark:border-emerald-800/60 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <div className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Persisted to SQLite · Audit ID #{latestAudit.audit_id}</span>
            </div>
            <div className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Database className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Matched GCC: <strong>{latestAudit.matched_node_id}</strong> ({latestAudit.company})</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500">ATS Match Score</div>
              <div className="text-base font-bold text-indigo-700 dark:text-indigo-400 tabular-nums">{latestAudit.ats_score}%</div>
            </div>
            <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500">FAISS L2 Distance</div>
              <div className="text-base font-bold text-slate-900 dark:text-white tabular-nums">{latestAudit.euclidean_distance.toFixed(4)}</div>
            </div>
            <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500">Displaceability</div>
              <div className="text-base font-bold text-amber-700 dark:text-amber-400 tabular-nums">{latestAudit.displaceability_rate}%</div>
            </div>
            <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500">Deficit Tokens</div>
              <div className="text-base font-bold text-rose-700 dark:text-rose-400 tabular-nums">{latestAudit.deficit_tokens.length}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            <div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mb-1">Matched Tokens ({latestAudit.matched_tokens.length})</div>
              <div className="flex flex-wrap gap-1.5">
                {latestAudit.matched_tokens.length === 0 ? (
                  <span className="text-slate-500 italic">None detected</span>
                ) : (
                  latestAudit.matched_tokens.map(tok => (
                    <span key={tok} className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/50">
                      {tok}
                    </span>
                  ))
                )}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-rose-700 dark:text-rose-400 font-semibold mb-1">Deficit Tokens ({latestAudit.deficit_tokens.length})</div>
              <div className="flex flex-wrap gap-1.5">
                {latestAudit.deficit_tokens.length === 0 ? (
                  <span className="text-emerald-700 dark:text-emerald-400">Zero deficits</span>
                ) : (
                  latestAudit.deficit_tokens.map(tok => (
                    <span key={tok} className="px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700/50">
                      {tok}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
