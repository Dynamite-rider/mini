import React, { useState } from 'react';
import { CandidateProfile, CorporateTarget } from '../types';
import { ShieldAlert, ShieldCheck, Send, Terminal } from 'lucide-react';

interface Node1TpoProxyProps {
  candidate: CandidateProfile;
  target: CorporateTarget;
}

export const Node1TpoProxy: React.FC<Node1TpoProxyProps> = ({ candidate, target }) => {
  const [stealthActive, setStealthActive] = useState(true);
  const [dispatchLogs, setDispatchLogs] = useState<string[]>([
    `[SYS-INIT] TPO Stealth Proxy Router active.`,
    `[GATEWAY] Encrypted tunnel listening on 127.0.0.1:9042`,
    `[FILTER] Stripping institutional headers: "${candidate.college}" & Roll# ID`
  ]);
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchedSuccess, setDispatchedSuccess] = useState(false);

  const handleSimulateDispatch = () => {
    setIsDispatching(true);
    setDispatchedSuccess(false);

    const steps = [
      `[TUNNEL] Establishing AES-256 GCM socket to ${target.company} (${target.nodeId})...`,
      `[ANONYMIZER] Masking candidate MAC/IP from campus Wi-Fi telemetry sensor...`,
      `[INJECTION] Injecting verified Git commit hash: SHA256:${candidate.name.replace(' ', '').toLowerCase()}_9c4a88`,
      `[BYPASS] TPO "One Student, One Job" interceptor bypassed: 0 trace packets recorded.`,
      `[DELIVERY] Application payload deposited into ${target.company} Engineering Referral Inbox. Receipt: GCC-DISPATCH-OK-${Date.now().toString(16)}`
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setDispatchLogs(prev => [...prev, step]);
        if (idx === steps.length - 1) {
          setIsDispatching(false);
          setDispatchedSuccess(true);
        }
      }, (idx + 1) * 350);
    });
  };

  return (
    <div className="rounded-xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] p-6 space-y-6">
      {/* Node Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DED5] dark:border-[#272724]">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#57554E] dark:text-[#A19E95] mb-1">
            <span className="font-semibold text-[#F59E0B]">Node 01 [SIMULATION]</span>
            <span aria-hidden="true">·</span>
            <span>Institutional Evasion Multiplier</span>
          </div>
          <h2 className="font-display text-xl font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
            The TPO Blockade Proxy Portal
          </h2>
          <p className="text-xs text-[#57554E] dark:text-[#A19E95] mt-1 max-w-2xl font-mono leading-relaxed">
            Neutralizes punitive &ldquo;One Student, One Job&rdquo; college placement cell rules by tunneling verified candidate code tokens directly into GCC referral streams without college server detection.
          </p>
        </div>

        {/* Stealth Switch */}
        <div className="flex items-center gap-3 bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] px-3.5 py-2.5 rounded-lg shrink-0">
          <div className="text-right">
            <div className="text-[11px] font-mono text-[#57554E] dark:text-[#A19E95]">Stealth Router</div>
            <div className={`text-xs font-mono font-bold ${stealthActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {stealthActive ? 'Active (AES-256)' : 'Direct (Exposed)'}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={stealthActive}
            aria-label="Toggle Stealth Proxy Router"
            onClick={() => setStealthActive(!stealthActive)}
            className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#FF4F17] ${
              stealthActive ? 'bg-emerald-600 justify-end' : 'bg-rose-600 justify-start'
            }`}
          >
            <span className="bg-white w-5 h-5 rounded-full"></span>
          </button>
        </div>
      </div>

      {/* Comparison Grid: College TPO View vs Sovereign GCC View */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* What the College Placement Cell Sees */}
        <div className={`p-4 rounded-lg border ${stealthActive ? 'bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border-[#E2DED5] dark:border-[#272724]' : 'bg-rose-500/10 border-rose-500/30'}`}>
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#E2DED5] dark:border-[#272724]">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#0C0C0B] dark:text-[#F4F1EA]">
              <ShieldAlert className="w-4 h-4 text-[#FF4F17]" />
              <span>College TPO Monitoring Log</span>
            </div>
            <span className="text-[11px] font-mono text-[#57554E] dark:text-[#A19E95]">
              Campus Subnet
            </span>
          </div>

          <div className="space-y-2.5 text-xs font-mono">
            <div className="flex justify-between gap-2">
              <span className="text-[#57554E] dark:text-[#A19E95] shrink-0">Candidate Ref:</span>
              <span className="text-[#0C0C0B] dark:text-[#F4F1EA] truncate">{candidate.id.toUpperCase()}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#57554E] dark:text-[#A19E95] shrink-0">Recorded Status:</span>
              <span className="text-[#FF4F17] font-semibold truncate" title={candidate.placementBlock}>
                {candidate.placementBlock}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#57554E] dark:text-[#A19E95] shrink-0">Campus Gate:</span>
              <span className="text-rose-600 dark:text-rose-400 font-semibold text-right">
                Locked (Barred from off-campus drives)
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#57554E] dark:text-[#A19E95] shrink-0">Intercept Sensor:</span>
              <span className={stealthActive ? 'text-emerald-700 dark:text-emerald-400 font-bold text-right' : 'text-rose-600 dark:text-rose-400 font-bold text-right'}>
                {stealthActive ? '0 Packets Detected (Blind)' : 'ALERT: Unauthorized Application!'}
              </span>
            </div>
          </div>
        </div>

        {/* What the Corporate GCC Engineering Manager Receives */}
        <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-emerald-500/20">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Direct GCC Feed ({target.company})</span>
            </div>
            <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
              Verified Sovereign
            </span>
          </div>

          <div className="space-y-2.5 text-xs font-mono">
            <div className="flex justify-between gap-2">
              <span className="text-[#57554E] dark:text-[#A19E95] shrink-0">Stealth Proxy Node:</span>
              <span className="text-[#FF4F17] font-bold truncate">SOV_PROXY_BLR_09X (Anonymized)</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#57554E] dark:text-[#A19E95] shrink-0">Institutional Filter:</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold text-right">Bypassed (Zero Domain Trace)</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#57554E] dark:text-[#A19E95] shrink-0">Proof of Work:</span>
              <span className="text-[#0C0C0B] dark:text-[#F4F1EA] font-semibold truncate">
                {candidate.githubCommits} Commits · {candidate.skills.slice(0, 4).join(', ')}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#57554E] dark:text-[#A19E95] shrink-0">Routing Target:</span>
              <span className="text-[#0C0C0B] dark:text-[#F4F1EA] truncate">{target.nodeId} · Engineering Review</span>
            </div>
          </div>
        </div>
      </div>

      {/* Simulated Stealth Router Dispatch Console */}
      <div className="p-4 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono text-[#0C0C0B] dark:text-[#F4F1EA]">
            <Terminal className="w-4 h-4 text-[#FF4F17]" />
            <span className="font-semibold">Simulated Tunneling &amp; Referral Dispatch Stream</span>
          </div>
          <button
            type="button"
            onClick={handleSimulateDispatch}
            disabled={isDispatching}
            className={`px-4 py-2 min-h-[44px] rounded-lg text-xs font-mono font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
              isDispatching
                ? 'bg-[#E2DED5] dark:bg-[#272724] text-[#57554E] dark:text-[#A19E95] cursor-wait'
                : 'bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isDispatching ? 'Routing Encrypted Packet...' : `Dispatch Stealth Referral to ${target.company}`}</span>
          </button>
        </div>

        {/* Log Output Window */}
        <div className="bg-white dark:bg-[#0C0C0B] rounded-lg p-3.5 border border-[#E2DED5] dark:border-[#272724] font-mono text-xs text-[#0C0C0B] dark:text-[#F4F1EA] space-y-1.5 h-36 overflow-y-auto">
          {dispatchLogs.map((log, idx) => (
            <div key={idx} className="leading-relaxed flex items-start gap-2">
              <span className="text-[#57554E] dark:text-[#A19E95] select-none">&gt;</span>
              <span
                className={
                  log.includes('DELIVERY')
                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                    : log.includes('BYPASS')
                    ? 'text-[#FF4F17] font-medium'
                    : 'text-[#0C0C0B] dark:text-[#F4F1EA]'
                }
              >
                {log}
              </span>
            </div>
          ))}
        </div>

        {dispatchedSuccess && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Candidate referral routed directly to {target.company} Engineering Lead without TPO alert.</span>
            </div>
            <span className="font-bold text-[#0C0C0B] dark:text-[#F4F1EA] shrink-0">HTTP 202 ACCEPTED</span>
          </div>
        )}
      </div>
    </div>
  );
};
