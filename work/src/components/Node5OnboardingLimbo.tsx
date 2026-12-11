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
    <div className="rounded-xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] p-6 space-y-6">
      {/* Node Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DED5] dark:border-[#272724]">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#57554E] dark:text-[#A19E95] mb-1">
            <span className="font-semibold text-[#F59E0B]">Node 05 [SIMULATION]</span>
            <span aria-hidden="true">·</span>
            <span>Limbo Capitalization Multiplier</span>
          </div>
          <h2 className="font-display text-xl font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
            The Onboarding Limbo State Machine
          </h2>
          <p className="text-xs text-[#57554E] dark:text-[#A19E95] mt-1 max-w-2xl font-mono leading-relaxed">
            Converts delayed campus service onboarding (6–12 month bench stall) into sovereign liquidity. Matches idle candidates with paid open-source bounties &amp; micro-consulting contracts.
          </p>
        </div>

        {/* Hot-Swappable Asset Toggle */}
        <div className="flex items-center gap-3 bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] px-3.5 py-2.5 rounded-lg shrink-0">
          <div className="text-right">
            <div className="text-[11px] font-mono text-[#57554E] dark:text-[#A19E95]">State Registry</div>
            <div className={`text-xs font-mono font-bold ${isHotSwappable ? 'text-emerald-700 dark:text-emerald-400' : 'text-[#57554E] dark:text-[#A19E95]'}`}>
              {isHotSwappable ? 'Hot-Swappable Asset' : 'Dormant / Benched'}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isHotSwappable}
            aria-label="Toggle Hot-Swappable Asset Status"
            onClick={() => setIsHotSwappable(!isHotSwappable)}
            className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#FF4F17] ${
              isHotSwappable ? 'bg-emerald-600 justify-end' : 'bg-[#57554E] dark:bg-[#272724] justify-start'
            }`}
          >
            <span className="bg-white w-5 h-5 rounded-full"></span>
          </button>
        </div>
      </div>

      {/* Limbo Financial Opportunity Cost Calculator */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Months Slider */}
        <div className="p-4 rounded-lg bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono text-[#57554E] dark:text-[#A19E95]">
            <span>Joining Delay Duration:</span>
            <span className="text-[#FF4F17] font-bold tabular-nums">{delayedMonths} Months</span>
          </div>
          <input
            type="range"
            min="1"
            max="14"
            aria-label="Joining delay duration in months"
            value={delayedMonths}
            onChange={e => setDelayedMonths(Number(e.target.value))}
            className="w-full accent-[#FF4F17] cursor-pointer"
          />
          <div className="text-[11px] font-mono text-[#57554E] dark:text-[#A19E95] flex justify-between">
            <span>1 mo (Grace)</span>
            <span>6 mos (Standard)</span>
            <span>14 mos (Severe)</span>
          </div>
        </div>

        {/* Lost Opportunity Cost */}
        <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30">
          <div className="flex items-center justify-between text-xs font-mono text-rose-600 dark:text-rose-400 mb-1 font-medium">
            <span>Lost Service Wages</span>
            <Flame className="w-4 h-4" />
          </div>
          <div className="text-2xl font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            ₹{lostIncome.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-mono text-[#57554E] dark:text-[#A19E95] mt-1">
            At nominal ₹30k/mo base stipend forfeited while waiting
          </div>
        </div>

        {/* Bridge Liquidity Generated */}
        <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
          <div className="flex items-center justify-between text-xs font-mono text-[#F59E0B] mb-1 font-medium">
            <span>Active Bridge Runway [SIMULATION]</span>
            <Wallet className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="text-2xl font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            ₹{totalBridgeEarnings > 0 ? totalBridgeEarnings.toLocaleString('en-IN') : '0'}/mo
          </div>
          <div className="text-[11px] font-mono text-[#57554E] dark:text-[#A19E95] mt-1 tabular-nums">
            {claimedTasks.length} Sovereign Bounties Active
          </div>
        </div>
      </div>

      {/* Available Off-Campus Bridge Opportunities */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs font-mono">
          <span className="font-bold text-[#0C0C0B] dark:text-[#F4F1EA]">
            Sovereign Bridge Tasks for {candidate.name} ({opportunities.length})
          </span>
          <span className="text-[#57554E] dark:text-[#A19E95]">Claiming verifies &amp; adds required skills to vector</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {opportunities.map(opp => {
            const isClaimed = claimedTasks.includes(opp.id);
            return (
              <div
                key={opp.id}
                className={`p-4 rounded-lg border transition-colors flex flex-col justify-between ${
                  isClaimed
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : 'bg-[#F4F1EA]/70 dark:bg-[#1C1C19] border-[#E2DED5] dark:border-[#272724] hover:border-[#A19E95] dark:hover:border-[#57554E]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="text-[11px] font-mono text-[#FF4F17] font-medium">
                        {opp.type} · {opp.difficulty}
                      </div>
                      <h3 className="text-sm font-bold text-[#0C0C0B] dark:text-[#F4F1EA] mt-1 leading-snug">{opp.title}</h3>
                      <div className="text-xs font-mono text-[#57554E] dark:text-[#A19E95] mt-0.5">{opp.organization}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        ₹{opp.monthlyCompINR.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] font-mono text-[#57554E] dark:text-[#A19E95]">per milestone</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 my-3 text-[11px] font-mono text-[#57554E] dark:text-[#A19E95]">
                    {opp.requiredSkills.map((s, idx) => (
                      <React.Fragment key={s}>
                        {idx > 0 && <span className="text-[#57554E] dark:text-[#A19E95]" aria-hidden="true">·</span>}
                        <span className="font-medium text-[#0C0C0B] dark:text-[#F4F1EA]">{s}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2DED5] dark:border-[#272724] flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#57554E] dark:text-[#A19E95]">
                    Status: <span className="text-[#0C0C0B] dark:text-[#F4F1EA] font-medium">{isClaimed ? 'Active' : opp.status}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => handleClaim(opp)}
                    disabled={isClaimed}
                    className={`px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                      isClaimed
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 cursor-default'
                        : 'bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white'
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
