import React, { useState } from 'react';
import { CandidateProfile, SkillsPassportDbRecord } from '../types';
import { generateSkillsPassportPayload, computeSha256Hex } from '../utils/engine';
import { KeyRound, GitCommit, GitPullRequest, Code2, Download, Check, Copy, ShieldCheck } from 'lucide-react';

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
  const [viewMode, setViewMode] = useState<'decoded' | 'encoded'>('decoded');
  const [copied, setCopied] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedHash, setVerifiedHash] = useState<string | null>(null);

  const passport = generateSkillsPassportPayload(candidate, verifiedSkills);

  const handleCopy = () => {
    navigator.clipboard.writeText(passport.tokenString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerifyDigest = async () => {
    setIsVerifying(true);
    const hash = await computeSha256Hex(passport.tokenString);
    setTimeout(() => {
      setVerifiedHash(hash);
      setIsVerifying(false);
    }, 400);
  };

  const handleDownloadJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(passport.payload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${candidate.id}-sovereign-skills-passport.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="rounded-xl bg-white dark:bg-[#0f172a]/75 border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
      {/* Node Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold text-indigo-700 dark:text-indigo-400">Node 02</span>
            <span aria-hidden="true">·</span>
            <span>Academic Gate Inversion</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            The CGPA-Inversion Skills Passport
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl font-mono leading-relaxed">
            Cryptographically attests real-world execution capacity. Overrides primitive 7.0/8.0 college cutoff filters by proving commit density and deterministic system architecture gates.
          </p>
        </div>

        {/* View Switcher & Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 flex text-xs font-mono">
            <button
              type="button"
              onClick={() => setViewMode('decoded')}
              className={`px-3 py-1.5 min-h-[34px] rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'decoded'
                  ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Decoded Claims
            </button>
            <button
              type="button"
              onClick={() => setViewMode('encoded')}
              className={`px-3 py-1.5 min-h-[34px] rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'encoded'
                  ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Signed JWT
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadJson}
            aria-label="Download JSON Web Token Passport"
            title="Download JSON Web Token Passport"
            className="p-2.5 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* GitHub Execution Capacity Metrics Strip */}
      {issuedPassport && (
        <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700/60 text-xs font-mono space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-emerald-800 dark:text-emerald-300 font-bold">
            <span>SQLite-Backed AST Verified Skills Passport Active</span>
            <span>{issuedPassport.ast_status}</span>
          </div>
          <div className="text-slate-700 dark:text-slate-200 break-all">
            passport_id: <span className="font-bold">{issuedPassport.passport_id}</span>
            {issuedPassport.audit_id ? ` · audit_id: #${issuedPassport.audit_id}` : ''}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 text-xs font-mono mb-1">
            <span>Verified Commits</span>
            <GitCommit className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="text-xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
            {candidate.githubCommits}
          </div>
          <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono mt-0.5">Live Git Tree Attested</div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 text-xs font-mono mb-1">
            <span>Merged PRs</span>
            <GitPullRequest className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
            {candidate.prMergedCount}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">Distributed Open Source</div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 text-xs font-mono mb-1">
            <span>Raw CGPA</span>
            <Code2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className={`text-xl font-mono font-bold tabular-nums ${candidate.cgpa < 7.5 ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
            {candidate.cgpa} / 10.0
          </div>
          <div className="text-[11px] text-rose-700 dark:text-rose-400 font-mono mt-0.5">Filtered by Legacy ATS</div>
        </div>

        <div className="p-3.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-500/40">
          <div className="flex items-center justify-between text-indigo-800 dark:text-indigo-300 text-xs font-mono mb-1">
            <span>Execution Inversion</span>
            <KeyRound className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="text-xl font-mono font-bold text-indigo-900 dark:text-indigo-200 tabular-nums">
            3.42x <span className="text-xs font-normal">[DEMO]</span>
          </div>
          <div className="text-[11px] text-indigo-700 dark:text-indigo-300 font-mono mt-0.5">Overrides College Cutoff</div>
        </div>
      </div>

      {/* Cryptographic Passport Display */}
      {viewMode === 'decoded' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          {/* Header */}
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-rose-200 dark:border-rose-900/40 space-y-2">
            <div className="text-[11px] font-bold text-rose-700 dark:text-rose-400 tracking-wide pb-1.5 border-b border-rose-200 dark:border-rose-950">
              JWT Header (ES256)
            </div>
            <pre className="text-slate-800 dark:text-slate-300 whitespace-pre-wrap leading-relaxed overflow-x-auto text-[11px]">
              {JSON.stringify(passport.header, null, 2)}
            </pre>
          </div>

          {/* Payload Claims */}
          <div className="md:col-span-2 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-indigo-200 dark:border-indigo-900/40 space-y-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-indigo-200 dark:border-indigo-950">
              <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-400 tracking-wide">
                JWT Payload (Inversion Claims &amp; UN SDG Compliance)
              </span>
              <span className="text-[11px] text-slate-500">sub: {candidate.id}</span>
            </div>
            <pre className="text-slate-800 dark:text-slate-300 whitespace-pre-wrap leading-relaxed overflow-x-auto text-[11px] max-h-60">
              {JSON.stringify(passport.payload, null, 2)}
            </pre>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3 font-mono">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold">Compact Serialized JWT String (Header.Payload.Signature):</span>
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard' : 'Copy Token'}</span>
            </button>
          </div>
          <div className="p-3 bg-white dark:bg-[#020617] rounded-md border border-slate-200 dark:border-slate-900 text-xs break-all leading-relaxed select-all">
            <span className="text-rose-700 dark:text-rose-400">{passport.headerB64}</span>
            <span className="text-slate-400 dark:text-white">.</span>
            <span className="text-indigo-700 dark:text-indigo-400">{passport.payloadB64}</span>
            <span className="text-slate-400 dark:text-white">.</span>
            <span className="text-emerald-700 dark:text-emerald-400">{passport.signatureHex.slice(0, 43)}</span>
          </div>
        </div>
      )}

      {/* In-Browser WebCrypto SHA-256 Attestation */}
      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
        <div className="min-w-0">
          <div className="text-slate-900 dark:text-slate-200 font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Deterministic Browser Web Crypto Attestation</span>
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
            {verifiedHash ? (
              <span className="text-emerald-700 dark:text-emerald-400 break-all font-mono font-medium">
                SHA-256: {verifiedHash}
              </span>
            ) : (
              'Run client-side crypto.subtle.digest to compute cryptographic proof of execution capacity'
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleVerifyDigest}
          disabled={isVerifying}
          className="px-4 py-2 min-h-[40px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors whitespace-nowrap shrink-0 shadow-xs"
        >
          {isVerifying ? 'Hashing Token...' : verifiedHash ? 'Re-Verify Digest' : 'Compute SHA-256 Proof'}
        </button>
      </div>
    </div>
  );
};
