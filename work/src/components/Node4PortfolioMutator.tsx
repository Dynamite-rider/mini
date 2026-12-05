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
    <section className="rounded-xl bg-white dark:bg-[#090F1E] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Starter Project Generator
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            Generates an original starter architecture covering {missingSkills.slice(0, 3).join(', ') || 'your target stack'} for {target.company}, ready to send to the Code Originality Check.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setMutationSeed(prev => prev + 1)}
            aria-label="Regenerate starter project"
            className="px-4 py-2.5 min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${mutationSeed > 0 ? 'transition-transform duration-300' : ''}`} aria-hidden="true" />
            <span>Regenerate</span>
          </button>

          {onSendToAstVerifier && (
            <button
              type="button"
              onClick={() => onSendToAstVerifier(spec.coreImplementationCode)}
              className="px-5 py-2.5 min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>Send to Code Check</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Project Summary */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-base font-semibold text-slate-900 dark:text-white font-mono">
            {spec.projectName}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-indigo-700 dark:text-indigo-300 font-medium">
            {spec.technologiesUsed.map(tech => (
              <span key={tech} className="px-2.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800">
                {tech}
              </span>
            ))}
          </div>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {spec.regionalContext}
        </p>
      </div>

      {/* Code Viewer */}
      <div className="rounded-lg bg-slate-50 dark:bg-[#020617] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-100 dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setActiveCodeTab('implementation')}
              className={`px-3 py-2 min-h-[44px] rounded-md inline-flex items-center gap-1.5 font-medium transition-colors whitespace-nowrap ${
                activeCodeTab === 'implementation'
                  ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white border border-slate-200 dark:border-indigo-500'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Code className="w-3.5 h-3.5" aria-hidden="true" />
              <span>main.py</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCodeTab('tree')}
              className={`px-3 py-2 min-h-[44px] rounded-md inline-flex items-center gap-1.5 font-medium transition-colors whitespace-nowrap ${
                activeCodeTab === 'tree'
                  ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white border border-slate-200 dark:border-indigo-500'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FolderTree className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Project Files</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCodeTab('dockerfile')}
              className={`px-3 py-2 min-h-[44px] rounded-md inline-flex items-center gap-1.5 font-medium transition-colors whitespace-nowrap ${
                activeCodeTab === 'dockerfile'
                  ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white border border-slate-200 dark:border-indigo-500'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Dockerfile</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-[#090F1E] px-3 py-2 min-h-[44px] rounded-md transition-colors border border-slate-300 dark:border-slate-700 whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>

        <div className="p-4 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 overflow-x-auto max-h-[360px]">
          <pre className="whitespace-pre">
            {activeCodeTab === 'implementation' && spec.coreImplementationCode}
            {activeCodeTab === 'tree' && spec.directoryTree}
            {activeCodeTab === 'dockerfile' && spec.dockerfileConfig}
          </pre>
        </div>
      </div>
    </section>
  );
};
