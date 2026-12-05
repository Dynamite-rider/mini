import React, { useState } from 'react';
import { CandidateProfile, CorporateTarget } from '../types';
import { mutatePortfolioArchitecture } from '../utils/engine';
import { Code, Copy, Check, FolderTree, Terminal, RefreshCw, ArrowRight } from 'lucide-react';

interface Node4PortfolioMutatorProps {
  candidate: CandidateProfile;
  target: CorporateTarget;
  missingSkills: string[];
  onSendToAstVerifier?: (code: string) => void;
}

export const Node4PortfolioMutator: React.FC<Node4PortfolioMutatorProps> = ({
  candidate,
  target,
  missingSkills,
  onSendToAstVerifier
}) => {
  const [activeCodeTab, setActiveCodeTab] = useState<'implementation' | 'tree' | 'dockerfile'>('implementation');
  const [copied, setCopied] = useState(false);
  const [mutationSeed, setMutationSeed] = useState(0);

  const spec = mutatePortfolioArchitecture(target, missingSkills, candidate.name);

  const handleCopyCode = () => {
    let content = '';
    if (activeCodeTab === 'implementation') content = spec.coreImplementationCode;
    else if (activeCodeTab === 'tree') content = spec.directoryTree;
    else content = spec.dockerfileConfig;

    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl bg-white dark:bg-[#0f172a]/75 border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
      {/* Node Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold text-indigo-700 dark:text-indigo-400">Node 04</span>
            <span aria-hidden="true">·</span>
            <span>Plagiarism Neutralization</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Algorithmic Portfolio Plagiarism Mutator
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Combines computed vector deficit tokens ({missingSkills.slice(0, 3).join(', ') || 'Systems Skills'}) with localized infrastructure parameters to output a unique production architecture [DEMO].
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="bg-emerald-50 dark:bg-[#090F1E] border border-emerald-200 dark:border-slate-800 px-3.5 py-2 rounded-lg text-right">
            <div className="text-[11px] font-mono text-emerald-700 dark:text-slate-400">Mutator Target [DEMO]</div>
            <div className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-400 tabular-nums">
              {spec.uniquenessScore}% Entropy
            </div>
          </div>

          {onSendToAstVerifier && (
            <button
              type="button"
              onClick={() => onSendToAstVerifier(spec.coreImplementationCode)}
              className="px-3.5 py-2.5 min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-semibold transition-colors whitespace-nowrap shadow-xs"
            >
              <span>Send to AST Verifier</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMutationSeed(prev => prev + 1)}
            aria-label="Re-run mutation entropy"
            title="Re-run mutation entropy"
            className="p-2.5 min-h-[42px] min-w-[42px] flex items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-xs"
          >
            <RefreshCw className={`w-4 h-4 ${mutationSeed > 0 ? 'transition-transform duration-300' : ''}`} />
          </button>
        </div>
      </div>

      {/* Generated Project Spec Overview */}
      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Generated Architecture</div>
            <div className="text-base font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
              <span className="text-indigo-600 dark:text-indigo-400">&gt;</span>
              <span>{spec.projectName}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono text-indigo-700 dark:text-indigo-300">
            {spec.technologiesUsed.map((tech, idx) => (
              <React.Fragment key={tech}>
                {idx > 0 && <span className="text-slate-400" aria-hidden="true">·</span>}
                <span className="font-medium">{tech}</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="text-xs font-mono text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900/80 p-3 rounded-md border border-slate-200 dark:border-slate-800 leading-relaxed">
          <span className="text-amber-700 dark:text-amber-400 font-semibold">Localized Problem Context: </span>
          {spec.regionalContext}
        </div>
      </div>

      {/* Code Viewer Container */}
      <div className="rounded-lg bg-white dark:bg-[#020617] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        {/* Code Tabs Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1 text-xs font-mono">
            <button
              type="button"
              onClick={() => setActiveCodeTab('implementation')}
              className={`px-3 py-1.5 min-h-[34px] rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeCodeTab === 'implementation'
                  ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white font-semibold shadow-xs border border-slate-200 dark:border-indigo-500'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>Core Async Ingress Code</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCodeTab('tree')}
              className={`px-3 py-1.5 min-h-[34px] rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeCodeTab === 'tree'
                  ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white font-semibold shadow-xs border border-slate-200 dark:border-indigo-500'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FolderTree className="w-3.5 h-3.5" />
              <span>Production Directory Layout</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCodeTab('dockerfile')}
              className={`px-3 py-1.5 min-h-[34px] rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeCodeTab === 'dockerfile'
                  ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white font-semibold shadow-xs border border-slate-200 dark:border-indigo-500'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Dockerfile &amp; Deployment</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            className="flex items-center gap-1.5 text-xs font-mono text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 px-3 py-1.5 min-h-[34px] rounded-md transition-colors border border-slate-300 dark:border-slate-700 whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>

        {/* Code Content Area */}
        <div className="p-4 bg-slate-50 dark:bg-[#020617] font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 overflow-x-auto max-h-[380px]">
          <pre className="whitespace-pre">
            {activeCodeTab === 'implementation' && spec.coreImplementationCode}
            {activeCodeTab === 'tree' && spec.directoryTree}
            {activeCodeTab === 'dockerfile' && spec.dockerfileConfig}
          </pre>
        </div>
      </div>
    </div>
  );
};
