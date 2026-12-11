import React, { useState } from 'react';
import { auditSyllabus } from '../utils/engine';
import { SAMPLE_PREDATORY_COURSES } from '../data/mockData';
import { AuditResult } from '../types';
import { AlertOctagon, CheckCircle2, ShieldAlert, ExternalLink, BookOpen } from 'lucide-react';

export const Node3SyllabusAuditor: React.FC = () => {
  const [courseInput, setCourseInput] = useState('');
  const [auditResult, setAuditResult] = useState<AuditResult | null>(() =>
    auditSyllabus(SAMPLE_PREDATORY_COURSES[0].title)
  );
  const [isAuditing, setIsAuditing] = useState(false);

  const handleAudit = (inputString?: string) => {
    const target = inputString || courseInput;
    if (!target.trim()) return;

    setIsAuditing(true);
    setTimeout(() => {
      const result = auditSyllabus(target);
      setAuditResult(result);
      setIsAuditing(false);
    }, 300);
  };

  return (
    <div className="rounded-xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] p-6 space-y-6">
      {/* Node Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DED5] dark:border-[#272724]">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#57554E] dark:text-[#A19E95] mb-1">
            <span className="font-semibold text-[#FF4F17]">Node 03</span>
            <span aria-hidden="true">·</span>
            <span>Predatory FinOps Neutralizer</span>
          </div>
          <h2 className="font-display text-xl font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
            Predatory Certification Syllabus Auditor
          </h2>
          <p className="text-xs text-[#57554E] dark:text-[#A19E95] mt-1 max-w-2xl font-mono leading-relaxed">
            Protects Tier-2/3 undergraduates from predatory ed-tech certificate scams selling recycled YouTube clones. Exposes plagiarism risks and provides zero-cost sovereign curriculums.
          </p>
        </div>

        <div className="bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 rounded-lg shrink-0 sm:text-right">
          <div className="text-[11px] font-mono text-[#57554E] dark:text-[#A19E95]">Capital Preservation</div>
          <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            ₹{auditResult?.monetarySavingsINR.toLocaleString('en-IN')} Saved (100%)
          </div>
        </div>
      </div>

      {/* Input Field & Preset Buttons */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={courseInput}
            onChange={e => setCourseInput(e.target.value)}
            placeholder="Paste predatory course URL or curriculum title (e.g., ₹49,999 Full Stack Placement Guarantee)..."
            className="flex-1 min-h-[44px] bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] rounded-lg px-4 py-2.5 text-xs font-mono text-[#0C0C0B] dark:text-[#F4F1EA] placeholder-[#57554E] dark:placeholder-[#A19E95] focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
          />
          <button
            type="button"
            onClick={() => handleAudit()}
            disabled={isAuditing}
            className="px-5 py-2.5 min-h-[44px] rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-mono text-xs font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-2 shrink-0"
          >
            <AlertOctagon className="w-4 h-4" />
            <span>{isAuditing ? 'Auditing Syllabus...' : 'Audit Syllabus'}</span>
          </button>
        </div>

        {/* Quick-Audit Presets */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#57554E] dark:text-[#A19E95]">
          <span className="text-[11px]">Known Predatory Traps:</span>
          {SAMPLE_PREDATORY_COURSES.map(course => (
            <button
              key={course.title}
              type="button"
              onClick={() => {
                setCourseInput(course.title);
                handleAudit(course.title);
              }}
              className="px-2.5 py-1.5 rounded-md bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] text-[#0C0C0B] dark:text-[#F4F1EA] hover:border-[#FF4F17] transition-colors text-[11px]"
            >
              {course.title.slice(0, 32)}... (₹{course.cost.toLocaleString('en-IN')})
            </button>
          ))}
        </div>
      </div>

      {/* Audit Evaluation Output */}
      {auditResult && (
        <div className="space-y-6 pt-2">
          {/* Top Risk & Savings Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30">
              <div className="flex items-center justify-between text-rose-600 dark:text-rose-400 text-xs font-mono mb-1 font-medium">
                <span>Predatory Risk Index</span>
                <AlertOctagon className="w-4 h-4" />
              </div>
              <div className="text-2xl font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                {auditResult.predatoryRiskScore}% High Risk
              </div>
              <p className="text-[11px] text-[#57554E] dark:text-[#A19E95] font-mono mt-1">
                Exploitative pricing with zero placement liability
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#FF4F17]/10 border border-[#FF4F17]/30">
              <div className="flex items-center justify-between text-[#FF4F17] text-xs font-mono mb-1 font-medium">
                <span>Plagiarism Vulnerability</span>
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div className="text-2xl font-mono font-bold text-[#FF4F17] tabular-nums">
                {auditResult.boilerplatePlagiarismRisk}% Binned by ATS
              </div>
              <p className="text-[11px] text-[#57554E] dark:text-[#A19E95] font-mono mt-1">
                Recruiters filter out identical todo/netflix projects
              </p>
            </div>

            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400 text-xs font-mono mb-1 font-medium">
                <span>Tuition Trap Avoided</span>
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="text-2xl font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                ₹{auditResult.claimedCostINR.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-[#57554E] dark:text-[#A19E95] font-mono mt-1">
                100% Capital Preserved for Sovereign Upskilling
              </p>
            </div>
          </div>

          {/* Red Flag Extraction Breakdown */}
          <div className="p-4 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
              <AlertOctagon className="w-4 h-4 shrink-0" />
              <span>Extracted Curriculum Traps &amp; Red Flags ({auditResult.title})</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono">
              {auditResult.redFlags.map((flag, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-white dark:bg-[#151513] border border-rose-500/30 flex items-start gap-2">
                  <span className="text-rose-600 dark:text-rose-400 font-bold select-none">✕</span>
                  <span className="text-[#0C0C0B] dark:text-[#F4F1EA] leading-relaxed">{flag}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Zero-Cost Sovereign Curriculum Alternatives */}
          <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Zero-Cost Sovereign Alternative Curriculums (Open Source)</span>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                ₹0 Total Tuition
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {auditResult.freeAlternatives.map((alt, idx) => (
                <div key={idx} className="p-4 rounded-lg bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-mono font-semibold text-[#0C0C0B] dark:text-[#F4F1EA] mb-1">
                      {alt.resourceName}
                    </div>
                    <div className="text-[11px] font-mono text-[#FF4F17] mb-1.5 font-medium">{alt.type}</div>
                    <p className="text-xs text-[#57554E] dark:text-[#A19E95] leading-relaxed">{alt.description}</p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#E2DED5] dark:border-[#272724] flex items-center justify-between text-xs font-mono">
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">100% Free / Sovereign</span>
                    <a
                      href={alt.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0C0C0B] dark:text-[#F4F1EA] hover:text-[#FF4F17] flex items-center gap-1 transition-colors font-medium"
                    >
                      <span>Docs</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
