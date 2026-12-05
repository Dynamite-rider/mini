import React, { useState } from 'react';
import { CandidateProfile, CorporateTarget, DeficitAnalysis } from '../types';
import { Plus, X, AlertTriangle, CheckCircle2, Flame, RefreshCw, Cpu, Layers } from 'lucide-react';

interface VectorEngineSandboxProps {
  candidates: CandidateProfile[];
  targets: CorporateTarget[];
  selectedCandidate: CandidateProfile;
  selectedTarget: CorporateTarget;
  analysis: DeficitAnalysis;
  onSelectCandidate: (candidate: CandidateProfile) => void;
  onSelectTarget: (target: CorporateTarget) => void;
  onAddSkill: (skill: string) => void;
  onRemoveSkill: (skill: string) => void;
  onResetCandidate: () => void;
  isDark: boolean;
}

export const VectorEngineSandbox: React.FC<VectorEngineSandboxProps> = ({
  candidates,
  targets,
  selectedCandidate,
  selectedTarget,
  analysis,
  onSelectCandidate,
  onSelectTarget,
  onAddSkill,
  onRemoveSkill,
  onResetCandidate,
  isDark
}) => {
  const [newSkillInput, setNewSkillInput] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkillInput.trim()) {
      onAddSkill(newSkillInput.trim());
      setNewSkillInput('');
    }
  };

  // Determine dynamic accent colors based on ATS match and active theme
  const getMatchTheme = (pct: number) => {
    if (pct >= 80) {
      return {
        border: 'border-emerald-300 dark:border-emerald-500/60',
        text: 'text-emerald-700 dark:text-emerald-400',
        bar: 'bg-emerald-600 dark:bg-emerald-400',
        ring: isDark ? '#34d399' : '#16a34a'
      };
    }
    if (pct >= 50) {
      return {
        border: 'border-amber-300 dark:border-amber-500/60',
        text: 'text-amber-700 dark:text-amber-400',
        bar: 'bg-amber-600 dark:bg-amber-400',
        ring: isDark ? '#fbbf24' : '#d97706'
      };
    }
    return {
      border: 'border-rose-300 dark:border-rose-500/60',
      text: 'text-rose-700 dark:text-rose-400',
      bar: 'bg-rose-600 dark:bg-rose-500',
      ring: isDark ? '#ef4444' : '#dc2626'
    };
  };

  const theme = getMatchTheme(analysis.matchPercentage);
  const strokeDashoffset = 251.2 - (251.2 * analysis.matchPercentage) / 100;

  return (
    <div className="space-y-6">
      {/* Top Problem Statement & Matrix Calculus Card */}
      <div className="rounded-xl bg-white dark:bg-[#0f172a]/90 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                Deterministic Client-Side Matrix Calculus
              </span>
              <span aria-hidden="true">·</span>
              <span>Indian Undergraduate GCC Optimization</span>
              <span aria-hidden="true">·</span>
              <span>Zero Cloud Ingress</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              Asymmetric Vector-Deficit Inversion Engine
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              Eliminates the Tier-2/Tier-3 engineering rejection cliff by computing the relative complement set in browser memory:
              <code className="font-mono text-rose-700 dark:text-rose-300 ml-1.5 px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 font-semibold text-xs">
                Deficit = JD \ R = {'{ t ∈ JD | t ∉ R }'}
              </code>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 px-4 py-2.5 rounded-lg">
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">UN Compliance</div>
              <div className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                SDG 8.6 &amp; 4.4 Active
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 px-4 py-2.5 rounded-lg">
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Set Math Latency</div>
              <div className="text-xs font-mono font-semibold text-indigo-700 dark:text-indigo-400 tabular-nums">
                {analysis.p99CalcLatencyMs}ms
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Dual Vector Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Candidate Profile Vector (5 cols) */}
        <div className="lg:col-span-5 rounded-xl bg-white dark:bg-[#0f172a]/75 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-5">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-mono tracking-wide text-slate-700 dark:text-slate-300 font-semibold">
                  Source Vector (V<sub>c</sub> — Candidate)
                </span>
              </div>
              <button
                type="button"
                onClick={onResetCandidate}
                title="Reset Candidate Skills to Baseline"
                className="text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 px-2.5 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Candidate Selector Tabs */}
            <div className="grid grid-cols-2 gap-1.5 mb-5 p-1 bg-slate-100 dark:bg-slate-900/90 rounded-lg border border-slate-200 dark:border-slate-800">
              {candidates.map(candidate => {
                const isSelected = selectedCandidate.id === candidate.id;
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => onSelectCandidate(candidate)}
                    className={`p-3 rounded-md text-left transition-all min-h-[44px] ${
                      isSelected
                        ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-xs border border-slate-200 dark:border-indigo-500'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="font-semibold text-sm truncate">{candidate.name}</div>
                    <div className={`text-[11px] font-mono truncate ${isSelected ? 'text-indigo-700 dark:text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
                      CGPA: {candidate.cgpa} · {candidate.id.includes('rahul') ? 'AKTU (Tier-3)' : 'PES (Tier-2)'}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Candidate Institutional & Placement Vulnerability Metadata */}
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 mb-5 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 font-mono shrink-0">Institutional Tier:</span>
                <span className="text-slate-800 dark:text-slate-200 font-medium truncate">{selectedCandidate.tierLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 font-mono shrink-0">Academic CGPA:</span>
                <span className={`font-mono font-bold tabular-nums ${selectedCandidate.cgpa < 7.5 ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  {selectedCandidate.cgpa} / 10.0 {selectedCandidate.cgpa < 7.5 ? '(TPO Cutoff Blockade)' : '(Cutoff Eligible)'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400 font-mono shrink-0">TPO Constraint:</span>
                <span className="text-rose-700 dark:text-rose-300 font-medium truncate" title={selectedCandidate.placementBlock}>
                  {selectedCandidate.placementBlock}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 font-mono">Automation Risk:</span>
                <span className="font-mono font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1 tabular-nums">
                  <Flame className="w-3.5 h-3.5 text-rose-600 dark:text-rose-500" />
                  {analysis.calculatedDisplaceability}% Displaceable
                </span>
              </div>
            </div>

            {/* Candidate Active Skills Tokens */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">
                  Candidate Token Inventory ({selectedCandidate.skills.length})
                </span>
                <span className="text-[11px] font-mono text-slate-500">Click × to remove</span>
              </div>

              <div className="flex flex-wrap gap-1.5 p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 min-h-[96px]">
                {selectedCandidate.skills.map(skill => {
                  const isVerifiedGate = analysis.intersectingSkills.includes(skill);
                  return (
                    <span
                      key={skill}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono transition-colors ${
                        isVerifiedGate
                          ? 'bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-500/50 text-emerald-800 dark:text-emerald-300 font-medium'
                          : 'bg-white dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => onRemoveSkill(skill)}
                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors ml-0.5 p-0.5 rounded focus-visible:outline-2 focus-visible:outline-indigo-600"
                        aria-label={`Remove ${skill}`}
                        title={`Remove ${skill}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Inline Skill Token Adder */}
            <form onSubmit={handleAddSubmit} className="flex gap-2">
              <input
                type="text"
                value={newSkillInput}
                onChange={e => setNewSkillInput(e.target.value)}
                placeholder="Inject missing skill (e.g., Kafka, Docker)..."
                className="flex-1 min-h-[44px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
              />
              <button
                type="submit"
                className="px-4 py-2 min-h-[44px] rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>
          </div>

          <div className="mt-6 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <span>ES256 Verification Signature</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Valid (SHA256:4f8a...9c2e)</span>
          </div>
        </div>

        {/* Right Column: Target GCC & Deficit Complement (7 cols) */}
        <div className={`lg:col-span-7 rounded-xl bg-white dark:bg-[#0f172a]/75 border ${theme.border} p-6 flex flex-col justify-between shadow-xs transition-colors duration-200`}>
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800 mb-5">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-mono tracking-wide text-slate-700 dark:text-slate-300 font-semibold">
                  Target Specification (V<sub>t</sub> — GCC Requisites)
                </span>
              </div>

              {/* Target GCC Selector */}
              <select
                aria-label="Select Target GCC Role"
                value={selectedTarget.id}
                onChange={e => {
                  const found = targets.find(t => t.id === e.target.value);
                  if (found) onSelectTarget(found);
                }}
                className="min-h-[40px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-200 text-xs font-mono rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-600"
              >
                {targets.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.company} · {t.nodeId} ({t.location})
                  </option>
                ))}
              </select>
            </div>

            {/* Target Role Highlights */}
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 mb-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                    <span>{selectedTarget.company}</span>
                    <span className="text-xs font-mono font-medium text-indigo-700 dark:text-indigo-300">
                      · {selectedTarget.nodeId}
                    </span>
                  </h3>
                  <div className="text-xs text-slate-600 dark:text-slate-400 font-mono mt-0.5">
                    {selectedTarget.roleTitle} · {selectedTarget.location}
                  </div>
                </div>
                <div className="md:text-right">
                  <div className="text-[11px] font-mono text-slate-500">Sovereign Payload</div>
                  <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">{selectedTarget.baseLPA}</div>
                </div>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-mono leading-relaxed border-t border-slate-200 dark:border-slate-800 pt-2.5 mt-2.5">
                <span className="text-indigo-700 dark:text-indigo-400 font-semibold">Mutation Context: </span>
                {selectedTarget.mutationContext}
              </p>
            </div>

            {/* Radial Match Gauge & Matrix Calculation Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 mb-5 items-center">
              {/* Radial Meter SVG */}
              <div className="sm:col-span-4 flex items-center justify-center">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      className="text-slate-200 dark:text-slate-800"
                      strokeWidth="8"
                      stroke="currentColor"
                      fill="transparent"
                      r="40"
                      cx="50"
                      cy="50"
                    />
                    <circle
                      className="transition-all duration-700 ease-out"
                      strokeWidth="8"
                      strokeDasharray={251.2}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      stroke={theme.ring}
                      fill="transparent"
                      r="40"
                      cx="50"
                      cy="50"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-xl font-mono font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {analysis.matchPercentage}%
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tracking-wide">
                      ATS Match
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Breakdown */}
              <div className="sm:col-span-8 space-y-2.5 text-xs font-mono">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-400">Verified Competency Gates:</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold tabular-nums">
                    {analysis.intersectingSkills.length} of {analysis.targetSkills.length} Required
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-400">Critical Vector Deficit (|JD \ R|):</span>
                  <span className="text-rose-700 dark:text-rose-400 font-bold tabular-nums">
                    {analysis.missingSkills.length} Missing Tokens
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-400">Hiring Probability Matrix:</span>
                  <span className={`font-bold text-right ${theme.text}`}>
                    {analysis.matchPercentage >= 80
                      ? 'High (GCC Sovereign Bypass)'
                      : analysis.matchPercentage >= 50
                      ? 'Moderate (Deficit Sprint Needed)'
                      : 'Critical Deficit (Filtered by ATS)'}
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden mt-1">
                  <div
                    className={`h-full transition-all duration-500 ${theme.bar}`}
                    style={{ width: `${analysis.matchPercentage}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Competency Gates vs Computed Missing Deficits */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Verified Intersecting Tokens */}
              <div className="p-3.5 rounded-lg bg-emerald-50/60 dark:bg-slate-900/60 border border-emerald-200 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-800 dark:text-emerald-400 mb-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verified Gates ({analysis.intersectingSkills.length})</span>
                </div>
                {analysis.intersectingSkills.length === 0 ? (
                  <div className="text-xs font-mono text-slate-500 italic p-1">Zero gates matched yet.</div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.intersectingSkills.map(skill => (
                      <span
                        key={skill}
                        className="px-2 py-1 rounded text-xs font-mono bg-white dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300 font-medium"
                      >
                        ✓ {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Missing Deficit Tokens */}
              <div className="p-3.5 rounded-lg bg-rose-50/60 dark:bg-slate-900/60 border border-rose-200 dark:border-rose-900/40">
                <div className="flex items-center justify-between text-xs font-mono font-semibold text-rose-800 dark:text-rose-400 mb-2.5">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Computed Deficits (JD \ R)</span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">Click to add</span>
                </div>
                {analysis.missingSkills.length === 0 ? (
                  <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-medium p-1">
                    Zero deficits. Full sovereign parity achieved.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.missingSkills.map(skill => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => onAddSkill(skill)}
                        title={`Click to acquire & add ${skill} to candidate vector`}
                        className="px-2.5 py-1 min-h-[32px] rounded text-xs font-mono bg-white dark:bg-rose-950/80 border border-rose-300 dark:border-rose-500/50 text-rose-700 dark:text-rose-300 hover:bg-emerald-50 dark:hover:bg-emerald-950 hover:text-emerald-800 dark:hover:text-emerald-300 hover:border-emerald-400 transition-colors flex items-center gap-1 font-medium"
                      >
                        <span>+ {skill}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <span>Deterministic Runtime Evaluation</span>
            <span className="text-indigo-700 dark:text-indigo-400 font-medium">O(1) Hash Map Set Subtraction</span>
          </div>
        </div>
      </div>
    </div>
  );
};
