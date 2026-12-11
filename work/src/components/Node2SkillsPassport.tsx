import React, { useState } from 'react';
import { CandidateProfile, SkillsPassportDbRecord } from '../types';
import { generateSkillsPassportPayload, computeSha256Hex } from '../utils/engine';
import { Download, Check, Copy, ShieldCheck, ChevronDown } from 'lucide-react';
import { SpotlightCard } from './ui/SpotlightCard';

interface Node2SkillsPassportProps {
  candidate: CandidateProfile;
  verifiedSkills: string[];
  issuedPassport?: SkillsPassportDbRecord | null;
}

export const Node2SkillsPassport: React.FC<Node2SkillsPassportProps> = ({
  candidate,
  verifiedSkills,
  issuedPassport,
}) => {
  const [copied, setCopied] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedHash, setVerifiedHash] = useState<string | null>(null);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  const passport = generateSkillsPassportPayload(candidate, verifiedSkills);

  const handleCopy = () => {
    navigator.clipboard.writeText(issuedPassport?.passport_id || passport.tokenString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerifyDigest = async () => {
    setIsVerifying(true);
    const hash = await computeSha256Hex(passport.tokenString);
    setTimeout(() => {
      setVerifiedHash(hash);
      setIsVerifying(false);
    }, 300);
  };

  const handleDownloadJson = () => {
    const exportPayload = issuedPassport
      ? { ...passport.payload, sqlitePassport: issuedPassport }
      : passport.payload;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${candidate.id}-verified-profile.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <SpotlightCard className="p-6 sm:p-8">
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2DED5] dark:border-[#272724]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Verified Profile · SHA-256</span>
            </div>
            <h2 className="font-display text-xl font-semibold text-[#0C0C0B] dark:text-[#F4F1EA] tracking-[-0.025em]">
              {candidate.name}&apos;s Proof-of-Work Credential
            </h2>
            <p className="text-sm text-[#57554E] dark:text-[#A19E95]">
              Shares verified engineering skills and original code proof instead of relying on GPA cutoffs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2.5 min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-[#F4F1EA]/60 dark:bg-[#1C1C19] text-sm font-medium text-[#0C0C0B] dark:text-[#F4F1EA] hover:bg-[#E2DED5]/50 dark:hover:bg-[#272724] transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              <span>{copied ? 'Copied ID' : 'Copy ID'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadJson}
              className="px-4 py-2.5 min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white text-sm font-medium transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        {issuedPassport && (
          <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
              <span>Saved in SQLite (skills_passports)</span>
              <span>{issuedPassport.issued_at}</span>
            </div>
            <div className="text-xs font-mono break-all text-[#0C0C0B] dark:text-[#F4F1EA]">
              {issuedPassport.passport_id}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724]">
            <div className="text-xs text-[#57554E] dark:text-[#A19E95]">GitHub Commits</div>
            <div className="text-xl font-bold font-mono text-[#0C0C0B] dark:text-[#F4F1EA] mt-1 tabular-nums">
              {candidate.githubCommits}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724]">
            <div className="text-xs text-[#57554E] dark:text-[#A19E95]">Merged Pull Requests</div>
            <div className="text-xl font-bold font-mono text-[#0C0C0B] dark:text-[#F4F1EA] mt-1 tabular-nums">
              {candidate.prMergedCount}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724]">
            <div className="text-xs text-[#57554E] dark:text-[#A19E95]">Verified Skills</div>
            <div className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
              {(issuedPassport?.verified_tokens || verifiedSkills).length}
            </div>
          </div>
        </div>

        {/* Collapsible Technical Details (JWT & SHA-256 Digest) */}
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
            <span>Technical Details (ES256 JWT Claims &amp; WebCrypto SHA-256)</span>
          </button>

          {showTechnicalDetails && (
            <div className="mt-3 space-y-4">
              <pre className="p-4 rounded-lg bg-[#F4F1EA] dark:bg-[#0C0C0B] border border-[#E2DED5] dark:border-[#272724] font-mono text-xs text-[#0C0C0B] dark:text-[#F4F1EA] overflow-x-auto max-h-60">
                {JSON.stringify(passport.payload, null, 2)}
              </pre>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] text-xs">
                <div className="font-mono break-all text-[#0C0C0B] dark:text-[#F4F1EA]">
                  {verifiedHash ? `SHA-256: ${verifiedHash}` : 'Compute browser WebCrypto SHA-256 digest of JWT payload'}
                </div>
                <button
                  type="button"
                  onClick={handleVerifyDigest}
                  disabled={isVerifying}
                  className="px-4 py-2 min-h-[44px] rounded-lg bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white font-medium transition-colors shrink-0 disabled:opacity-50"
                >
                  {isVerifying ? 'Computing...' : 'Compute SHA-256'}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </SpotlightCard>
  );
};
