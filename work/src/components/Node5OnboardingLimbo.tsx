import React, { useState } from 'react';
import { CandidateProfile, BridgeOpportunity } from '../types';
import { BRIDGE_OPPORTUNITIES } from '../data/mockData';
import { Wallet, CheckCircle2, Flame, ArrowUpRight } from 'lucide-react';

interface Node5OnboardingLimboProps {
  candidate: CandidateProfile;
  onSkillAcquired: (skill: string) => void;
}

export const Node5OnboardingLimbo: React.FC<Node5OnboardingLimboProps> = ({
  candidate,
  onSkillAcquired
}) => {
  const [isHotSwappable, setIsHotSwappable] = useState(true);
  const [delayedMonths, setDelayedMonths] = useState(candidate.limboMonthsDelayed || 8);
  const [opportunities] = useState<BridgeOpportunity[]>(BRIDGE_OPPORTUNITIES);
  const [claimedTasks, setClaimedTasks] = useState<string[]>([]);

  const monthlyServicePay = 30000;
  const lostIncome = delayedMonths * monthlyServicePay;

  const handleClaim = (opp: BridgeOpportunity) => {
    if (claimedTasks.includes(opp.id)) return;
    setClaimedTasks(prev => [...prev, opp.id]);
    opp.requiredSkills.forEach(skill => onSkillAcquired(skill));
  };

  const totalBridgeEarnings = claimedTasks.reduce((acc, id) => {
    const opp = opportunities.find(o => o.id === id);
    return acc + (opp ? opp.monthlyCompINR : 0);
  }, 0);

  return (
    <div className="rounded-xl bg-white dark:bg-[#0f172a]/75 border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
      {/* Node Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold text-indigo-700 dark:text-indigo-400">Node 05 [SIMULATION]</span>
            <span aria-hidden="true">·</span>
            <span>Limbo Capitalization Multiplier</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            The Onboarding Limbo State Machine
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl font-mono leading-relaxed">
            Converts delayed campus service onboarding (6–12 month bench stall) into sovereign liquidity. Matches idle candidates with paid open-source bounties &amp; micro-consulting contracts.
          </p>
        </div>

        {/* Hot-Swappable Asset Toggle */}
        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 rounded-lg shrink-0">
          <div className="text-right">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">State Registry</div>
            <div className={`text-xs font-mono font-bold ${isHotSwappable ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'}`}>
              {isHotSwappable ? 'Hot-Swappable Asset' : 'Dormant / Benched'}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isHotSwappable}
            aria-label="Toggle Hot-Swappable Asset Status"
            onClick={() => setIsHotSwappable(!isHotSwappable)}
            className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${
              isHotSwappable ? 'bg-emerald-600 justify-end' : 'bg-slate-400 dark:bg-slate-700 justify-start'
            }`}
          >
            <span className="bg-white w-5 h-5 rounded-full shadow-xs"></span>
          </button>
        </div>
      </div>

      {/* Limbo Financial Opportunity Cost Calculator */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Months Slider */}
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-400">
            <span>Joining Delay Duration:</span>
            <span className="text-amber-700 dark:text-amber-400 font-bold tabular-nums">{delayedMonths} Months</span>
          </div>
          <input
            type="range"
            min="1"
            max="14"
            aria-label="Joining delay duration in months"
            value={delayedMonths}
            onChange={e => setDelayedMonths(Number(e.target.value))}
            className="w-full accent-indigo-600 cursor-pointer"
          />
          <div className="text-[11px] font-mono text-slate-500 flex justify-between">
            <span>1 mo (Grace)</span>
            <span>6 mos (Standard)</span>
            <span>14 mos (Severe)</span>
          </div>
        </div>

        {/* Lost Opportunity Cost */}
        <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50">
          <div className="flex items-center justify-between text-xs font-mono text-rose-800 dark:text-rose-300 mb-1 font-medium">
            <span>Lost Service Wages</span>
            <Flame className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-rose-700 dark:text-rose-400 tabular-nums">
            ₹{lostIncome.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-mono text-rose-700/90 dark:text-rose-300/80 mt-1">
            At nominal ₹30k/mo base stipend forfeited while waiting
          </div>
        </div>

        {/* Bridge Liquidity Generated */}
        <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50">
          <div className="flex items-center justify-between text-xs font-mono text-emerald-800 dark:text-emerald-300 mb-1 font-medium">
            <span>Active Bridge Runway [SIMULATION]</span>
            <Wallet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <div className="text-2xl font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            ₹{totalBridgeEarnings > 0 ? totalBridgeEarnings.toLocaleString('en-IN') : '0'}/mo
          </div>
          <div className="text-[11px] font-mono text-emerald-800/90 dark:text-emerald-300/80 mt-1 tabular-nums">
            {claimedTasks.length} Sovereign Bounties Active
          </div>
        </div>
      </div>

      {/* Available Off-Campus Bridge Opportunities */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs font-mono">
          <span className="font-bold text-slate-800 dark:text-slate-300">
            Sovereign Bridge Tasks for {candidate.name} ({opportunities.length})
          </span>
          <span className="text-slate-500">Claiming verifies &amp; adds required skills to vector</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {opportunities.map(opp => {
            const isClaimed = claimedTasks.includes(opp.id);
            return (
              <div
                key={opp.id}
                className={`p-4 rounded-lg border transition-colors flex flex-col justify-between ${
                  isClaimed
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-500/60'
                    : 'bg-slate-50/70 dark:bg-slate-950/80 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="text-[11px] font-mono text-indigo-700 dark:text-indigo-300 font-medium">
                        {opp.type} · {opp.difficulty}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1 leading-snug">{opp.title}</h3>
                      <div className="text-xs font-mono text-slate-600 dark:text-slate-400 mt-0.5">{opp.organization}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        ₹{opp.monthlyCompINR.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">per milestone</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 my-3 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                    {opp.requiredSkills.map((s, idx) => (
                      <React.Fragment key={s}>
                        {idx > 0 && <span className="text-slate-400" aria-hidden="true">·</span>}
                        <span className="font-medium">{s}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Status: <span className="text-slate-800 dark:text-slate-200 font-medium">{isClaimed ? 'Active' : opp.status}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => handleClaim(opp)}
                    disabled={isClaimed}
                    className={`px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                      isClaimed
                        ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700 cursor-default'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                    }`}
                  >
                    {isClaimed ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Contract Active</span>
                      </>
                    ) : (
                      <>
                        <span>Claim &amp; Inject Skills</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
