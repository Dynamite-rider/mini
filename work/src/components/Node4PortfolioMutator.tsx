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
    <section className="rounded-xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2DED5] dark:border-[#272724]">
        <div className="space-y-1">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-[#0C0C0B] dark:text-[#F4F1EA] tracking-[-0.025em]">
            Starter Project Generator
          </h2>
          <p className="text-sm text-[#57554E] dark:text-[#A19E95] max-w-2xl leading-relaxed">
            Generates an original starter architecture covering {missingSkills.slice(0, 3).join(', ') || 'your target stack'} for {target.company}, ready to send to the Code Originality Check.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setMutationSeed(prev => prev + 1)}
            aria-label="Regenerate starter project"
            className="px-4 py-2.5 min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-[#F4F1EA]/60 dark:bg-[#1C1C19] text-[#0C0C0B] dark:text-[#F4F1EA] hover:bg-[#E2DED5]/50 dark:hover:bg-[#272724] text-sm font-medium transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${mutationSeed > 0 ? 'transition-transform duration-300' : ''}`} aria-hidden="true" />
            <span>Regenerate</span>
          </button>

          {onSendToAstVerifier && (
            <button
              type="button"
              onClick={() => onSendToAstVerifier(spec.coreImplementationCode)}
              className="px-5 py-2.5 min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white text-sm font-medium transition-colors whitespace-nowrap"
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
          <div className="text-base font-semibold text-[#0C0C0B] dark:text-[#F4F1EA] font-mono">
            {spec.projectName}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#0C0C0B] dark:text-[#F4F1EA] font-medium">
            {spec.technologiesUsed.map(tech => (
              <span key={tech} className="px-2.5 py-0.5 rounded bg-[#F4F1EA] dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724]">
                {tech}
              </span>
            ))}
          </div>
        </div>
        <p className="text-sm text-[#57554E] dark:text-[#A19E95] leading-relaxed">
          {spec.regionalContext}
        </p>
      </div>

      {/* Code Viewer */}
      <div className="rounded-lg bg-[#F4F1EA] dark:bg-[#0C0C0B] border border-[#E2DED5] dark:border-[#272724] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#E2DED5]/40 dark:bg-[#1C1C19] border-b border-[#E2DED5] dark:border-[#272724]">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setActiveCodeTab('implementation')}
              className={`px-3 py-2 min-h-[44px] rounded-md inline-flex items-center gap-1.5 font-medium transition-colors whitespace-nowrap ${
                activeCodeTab === 'implementation'
                  ? 'bg-[#0C0C0B] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#0C0C0B]'
                  : 'text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA]'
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
                  ? 'bg-[#0C0C0B] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#0C0C0B]'
                  : 'text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA]'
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
                  ? 'bg-[#0C0C0B] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#0C0C0B]'
                  : 'text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA]'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Dockerfile</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0C0C0B] dark:text-[#F4F1EA] bg-white dark:bg-[#151513] px-3 py-2 min-h-[44px] rounded-md transition-colors border border-[#E2DED5] dark:border-[#272724] hover:border-[#FF4F17] whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5 text-[#FF4F17]" aria-hidden="true" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>

        <div className="p-4 font-mono text-xs leading-relaxed text-[#0C0C0B] dark:text-[#F4F1EA] overflow-x-auto max-h-[360px]">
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
