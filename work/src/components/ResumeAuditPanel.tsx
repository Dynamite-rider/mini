import React, { useState } from 'react';
import { CandidateProfile, CorporateTarget, ResumeAuditResult } from '../types';
import { FileText, Upload, ArrowRight, AlertCircle, CheckCircle2, Loader2, ChevronDown } from 'lucide-react';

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
  const [targetMode, setTargetMode] = useState<'auto' | string>('auto');
  const [resumeText, setResumeText] = useState(
    `${selectedCandidate.name}: ${selectedCandidate.tierLabel} (${selectedCandidate.college}), CGPA ${selectedCandidate.cgpa}.\n` +
      `Core Technical Skills: ${selectedCandidate.skills.join(', ')}.\n` +
      `Engineering Experience: Built REST APIs, automated Git workflows (${selectedCandidate.githubCommits} commits, ${selectedCandidate.prMergedCount} merged PRs), and microservice prototypes.`
  );
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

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
      setErrorMsg(err instanceof Error ? err.message : 'Unable to check resume right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#0C0C0B] dark:text-[#F4F1EA] tracking-[-0.025em]">
              Check Your Resume Against Top Roles
            </h1>
            <p className="text-sm text-[#57554E] dark:text-[#A19E95] max-w-2xl leading-relaxed">
              Paste your resume or upload a PDF to find your closest role match and see the exact missing skills to focus on next.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLoadCandidateSample}
            className="px-4 py-2.5 min-h-[44px] rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-[#F4F1EA]/60 dark:bg-[#1C1C19] text-sm font-medium text-[#0C0C0B] dark:text-[#F4F1EA] hover:bg-[#E2DED5]/50 dark:hover:bg-[#272724] transition-colors whitespace-nowrap shrink-0"
          >
            Load Sample Resume
          </button>
        </div>

        <form onSubmit={handleSubmitAudit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="candidate-name-input" className="block text-sm font-medium text-[#57554E] dark:text-[#A19E95] mb-1.5">
                Your Name
              </label>
              <input
                id="candidate-name-input"
                type="text"
                value={candidateName}
                onChange={e => setCandidateName(e.target.value)}
                placeholder="e.g., Rahul Kumar"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#ECE8DF]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] text-sm text-[#0C0C0B] dark:text-[#F4F1EA] focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
              />
            </div>

            <div>
              <label htmlFor="target-role-select" className="block text-sm font-medium text-[#57554E] dark:text-[#A19E95] mb-1.5">
                Target Role
              </label>
              <select
                id="target-role-select"
                value={targetMode}
                onChange={e => setTargetMode(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#ECE8DF]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] text-sm text-[#0C0C0B] dark:text-[#F4F1EA] focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
              >
                <option value="auto">Find Closest Role Match Automatically</option>
                {targets.map(t => (
                  <option key={t.nodeId} value={t.nodeId}>
                    {t.company} ({t.roleTitle})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            <div className="md:col-span-2">
              <label htmlFor="resume-text-input" className="block text-sm font-medium text-[#57554E] dark:text-[#A19E95] mb-1.5">
                Resume Text &amp; Projects
              </label>
              <textarea
                id="resume-text-input"
                rows={4}
                value={resumeText}
                onChange={e => setResumeText(e.target.value)}
                placeholder="Paste your skills, coursework, and projects..."
                className="w-full p-3.5 rounded-lg bg-[#ECE8DF]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] text-sm text-[#0C0C0B] dark:text-[#F4F1EA] leading-relaxed focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-[#57554E] dark:text-[#A19E95] mb-1.5">
                Or Upload PDF Resume
              </span>
              <label className="flex flex-col items-center justify-center gap-2 min-h-[112px] p-4 rounded-lg bg-[#ECE8DF]/70 dark:bg-[#1C1C19] border border-dashed border-[#E2DED5] dark:border-[#272724] text-sm text-[#57554E] dark:text-[#A19E95] cursor-pointer hover:border-[#FF4F17] text-center transition-colors">
                <Upload className="w-5 h-5 text-[#FF4F17]" aria-hidden="true" />
                <span className="font-medium truncate max-w-full">
                  {pdfFile ? pdfFile.name : 'Choose .pdf file (optional)'}
                </span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={e => setPdfFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {errorMsg && (
            <div role="alert" className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30 text-sm text-rose-700 dark:text-rose-400 flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              disabled={isSubmitting || (!resumeText.trim() && !pdfFile)}
              className={
                latestAudit
                  ? 'px-5 py-2.5 min-h-[44px] rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-[#ECE8DF]/60 dark:bg-[#1C1C19] text-[#0C0C0B] dark:text-[#F4F1EA] hover:bg-[#ECE8DF] dark:hover:bg-[#272724] disabled:opacity-60 text-sm font-medium inline-flex items-center gap-2 transition-colors'
                  : 'px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white disabled:opacity-60 text-sm font-medium inline-flex items-center gap-2 transition-colors'
              }
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <FileText className="w-4 h-4" aria-hidden="true" />}
              <span>{isSubmitting ? 'Checking Resume...' : latestAudit ? 'Re-Run Resume Check' : 'Check Resume'}</span>
            </button>

            {latestAudit && (
              <button
                type="button"
                onClick={onOpenRoadmap}
                className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <span>Continue to Build Plan</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>
      </section>

      {latestAudit && (
        <section className="rounded-xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2DED5] dark:border-[#272724]">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Saved as Resume Check #{latestAudit.audit_id}</span>
              </div>
              <h2 className="font-display text-lg font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
                Closest Role Match: {latestAudit.company} ({latestAudit.role_title})
              </h2>
            </div>

            <div className="text-left sm:text-right">
              <div className="text-xs text-[#57554E] dark:text-[#A19E95]">Role Fit Score</div>
              <div className="text-2xl font-display font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA] tabular-nums">
                {latestAudit.ats_score}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                Matched Skills ({latestAudit.matched_tokens.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {latestAudit.matched_tokens.length === 0 ? (
                  <p className="text-sm text-[#57554E] dark:text-[#A19E95]">No matching skills detected yet.</p>
                ) : (
                  latestAudit.matched_tokens.map(tok => (
                    <span
                      key={tok}
                      className="px-3 py-1 rounded-md font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-xs font-medium"
                    >
                      {tok}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                Missing Skills ({latestAudit.deficit_tokens.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {latestAudit.deficit_tokens.length === 0 ? (
                  <p className="text-sm text-emerald-700 dark:text-emerald-400">All required skills covered.</p>
                ) : (
                  latestAudit.deficit_tokens.map(tok => (
                    <span
                      key={tok}
                      className="px-3 py-1 rounded-md font-mono bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-medium"
                    >
                      {tok}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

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
              <span>Technical Details (FAISS HNSW &amp; Benchmark Distance)</span>
            </button>

            {showTechnicalDetails && (
              <div className="mt-3 p-4 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] text-xs space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                  <div>
                    <div className="text-[#57554E] dark:text-[#A19E95]">audit_id</div>
                    <div className="font-semibold text-[#0C0C0B] dark:text-[#F4F1EA]">#{latestAudit.audit_id}</div>
                  </div>
                  <div>
                    <div className="text-[#57554E] dark:text-[#A19E95]">matched_node_id</div>
                    <div className="font-semibold text-[#0C0C0B] dark:text-[#F4F1EA]">{latestAudit.matched_node_id}</div>
                  </div>
                  <div>
                    <div className="text-[#57554E] dark:text-[#A19E95]">FAISS L2 Distance</div>
                    <div className="font-semibold text-[#0C0C0B] dark:text-[#F4F1EA] tabular-nums">{latestAudit.euclidean_distance.toFixed(4)}</div>
                  </div>
                  <div>
                    <div className="text-[#57554E] dark:text-[#A19E95]">Displaceability</div>
                    <div className="font-semibold text-[#0C0C0B] dark:text-[#F4F1EA] tabular-nums">{latestAudit.displaceability_rate}%</div>
                  </div>
                </div>
                <div className="text-[#57554E] dark:text-[#A19E95] font-mono">
                  Encoder: <span className="text-[#0C0C0B] dark:text-[#F4F1EA]">all-MiniLM-L6-v2 (384-d)</span> · Index: <span className="text-[#0C0C0B] dark:text-[#F4F1EA]">faiss.IndexHNSWFlat(384, 32)</span>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
