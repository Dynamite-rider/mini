import React, { useState, useMemo, useEffect } from 'react';
import { CANDIDATE_PROFILES, CORPORATE_TARGETS } from './data/mockData';
import {
  AstVerificationResult,
  CandidateProfile,
  ResumeAuditResult,
  SkillsPassportDbRecord,
} from './types';
import { computeDeficitAnalysis } from './utils/engine';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { VectorEngineSandbox } from './components/VectorEngineSandbox';
import { ResumeAuditPanel } from './components/ResumeAuditPanel';
import { RemediationRoadmap } from './components/RemediationRoadmap';
import { AstVerificationPanel } from './components/AstVerificationPanel';
import { DatabaseInspector } from './components/DatabaseInspector';
import { Node1TpoProxy } from './components/Node1TpoProxy';
import { Node2SkillsPassport } from './components/Node2SkillsPassport';
import { Node3SyllabusAuditor } from './components/Node3SyllabusAuditor';
import { Node4PortfolioMutator } from './components/Node4PortfolioMutator';
import { Node5OnboardingLimbo } from './components/Node5OnboardingLimbo';
import { InterviewSandbox } from './components/InterviewSandbox';
import { ShieldCheck, Cpu, Activity, Database } from 'lucide-react';

const SESSION_STORAGE_KEY = 'skillbridge_session';
const THEME_STORAGE_KEY = 'skillbridge_theme';

function loadInitialDarkMode(): boolean {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light') return false;
    if (saved === 'dark') return true;
  } catch {
    // Ignore storage errors
  }
  return true; // Default to Obsidian Telemetry Deck dark workstation
}

interface StoredSession {
  candidateId: string;
  targetId: string;
  customProfile?: CandidateProfile;
}

function loadStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    return parsed?.candidateId ? parsed : null;
  } catch {
    return null;
  }
}

export default function App() {
  const initialSession = useMemo(() => loadStoredSession(), []);
  const [isSignedIn, setIsSignedIn] = useState<boolean>(Boolean(initialSession));
  const [activeTab, setActiveTab] = useState<string>('engine');
  const [isDark, setIsDark] = useState<boolean>(() => loadInitialDarkMode());
  const [candidates, setCandidates] = useState<CandidateProfile[]>(() =>
    initialSession?.customProfile
      ? [initialSession.customProfile, ...CANDIDATE_PROFILES]
      : CANDIDATE_PROFILES
  );
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    initialSession?.candidateId || CANDIDATE_PROFILES[0].id
  );
  const [selectedTargetId, setSelectedTargetId] = useState<string>(
    initialSession?.targetId || CORPORATE_TARGETS[0].id
  );

  // End-to-end backend audit -> roadmap -> Tree-Sitter AST -> SQLite Passport state
  const [activeAuditId, setActiveAuditId] = useState<number | null>(null);
  const [latestAudit, setLatestAudit] = useState<ResumeAuditResult | null>(null);
  const [auditedDeficitTokens, setAuditedDeficitTokens] = useState<string[] | null>(null);
  const [latestAstResult, setLatestAstResult] = useState<AstVerificationResult | null>(null);
  const [latestPassport, setLatestPassport] = useState<SkillsPassportDbRecord | null>(null);
  const [mutatedCodeDraft, setMutatedCodeDraft] = useState<string | null>(null);

  // Sync html .dark class cleanly and persist theme choice
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  const selectedCandidate = useMemo(
    () => candidates.find(c => c.id === selectedCandidateId) || candidates[0],
    [candidates, selectedCandidateId]
  );

  const selectedTarget = useMemo(
    () => CORPORATE_TARGETS.find(t => t.id === selectedTargetId) || CORPORATE_TARGETS[0],
    [selectedTargetId]
  );

  // Real-time Asymmetric Vector-Deficit Engine (JD \ R)
  const analysis = useMemo(() => {
    return computeDeficitAnalysis(
      selectedCandidate.skills,
      selectedTarget.requirements,
      selectedCandidate.id,
      selectedTarget.id
    );
  }, [selectedCandidate.skills, selectedTarget.requirements, selectedCandidate.id, selectedTarget.id]);

  const activeDeficitTokens = auditedDeficitTokens ?? analysis.missingSkills;

  const handleAuditComplete = (result: ResumeAuditResult) => {
    setActiveAuditId(result.audit_id);
    setLatestAudit(result);
    setAuditedDeficitTokens(result.deficit_tokens);
    const matchedTarget = CORPORATE_TARGETS.find(t => t.nodeId === result.matched_node_id);
    if (matchedTarget) {
      setSelectedTargetId(matchedTarget.id);
    }
  };

  const handleAstComplete = (result: AstVerificationResult) => {
    setLatestAstResult(result);
    if (result.skills_passport) {
      setLatestPassport(result.skills_passport);
    }
  };

  // Skill Token mutation handlers
  const handleAddSkill = (skillName: string) => {
    const trimmed = skillName.trim();
    if (!trimmed) return;

    setCandidates(prev =>
      prev.map(c => {
        if (c.id === selectedCandidate.id) {
          const exists = c.skills.some(s => s.toLowerCase() === trimmed.toLowerCase());
          if (exists) return c;
          return {
            ...c,
            skills: [...c.skills, trimmed]
          };
        }
        return c;
      })
    );
  };

  const handleRemoveSkill = (skillName: string) => {
    setCandidates(prev =>
      prev.map(c => {
        if (c.id === selectedCandidate.id) {
          return {
            ...c,
            skills: c.skills.filter(s => s.toLowerCase() !== skillName.toLowerCase())
          };
        }
        return c;
      })
    );
  };

  const handleSignInDemo = (candidateId: string, targetId: string) => {
    setCandidates(CANDIDATE_PROFILES);
    setSelectedCandidateId(candidateId);
    setSelectedTargetId(targetId);
    setActiveTab('engine');
    setIsSignedIn(true);
    try {
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ candidateId, targetId } satisfies StoredSession)
      );
    } catch {
      // Ignore storage errors in restricted environments
    }
  };

  const handleSignInCustom = (profile: CandidateProfile, targetId: string) => {
    setCandidates([profile, ...CANDIDATE_PROFILES]);
    setSelectedCandidateId(profile.id);
    setSelectedTargetId(targetId);
    setActiveTab('engine');
    setIsSignedIn(true);
    try {
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({
          candidateId: profile.id,
          targetId,
          customProfile: profile
        } satisfies StoredSession)
      );
    } catch {
      // Ignore storage errors in restricted environments
    }
  };

  const handleSignOut = () => {
    setIsSignedIn(false);
    setActiveTab('engine');
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleResetCandidate = () => {
    const original =
      CANDIDATE_PROFILES.find(c => c.id === selectedCandidate.id) ||
      loadStoredSession()?.customProfile;
    if (!original) return;

    setCandidates(prev =>
      prev.map(c => (c.id === selectedCandidate.id ? { ...original } : c))
    );
  };

  if (!isSignedIn) {
    return (
      <LandingPage
        isDark={isDark}
        onToggleTheme={() => setIsDark(prev => !prev)}
        onSignInDemo={handleSignInDemo}
        onSignInCustom={handleSignInCustom}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#020617] dark:text-white flex flex-col selection:bg-indigo-600 selection:text-white font-sans antialiased transition-colors duration-200">
      {/* Top 3-Zone Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isDark={isDark}
        onToggleTheme={() => setIsDark(prev => !prev)}
        userName={selectedCandidate.name}
        userAvatar={selectedCandidate.avatarSeed}
        onSignOut={handleSignOut}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl mx-auto px-4 lg:px-8 py-6 w-full space-y-8">
        {/* Compact Workspace Telemetry Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-white dark:bg-[#090F1E] border border-slate-200 dark:border-slate-800 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span className="text-slate-500 dark:text-slate-400">Client Set-Diff Latency:</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">
                {analysis.p99CalcLatencyMs}ms
              </span>
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span className="text-slate-500 dark:text-slate-400">FAISS L2 Distance:</span>
              <span className="text-indigo-700 dark:text-indigo-300 font-semibold tabular-nums">
                {latestAudit ? latestAudit.euclidean_distance.toFixed(4) : 'Run Resume Audit'}
              </span>
            </span>
          </div>
          <div className="inline-flex items-center gap-3 text-emerald-700 dark:text-emerald-400 font-semibold">
            {activeAuditId !== null && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-700/60 text-indigo-700 dark:text-indigo-300">
                <Database className="w-3 h-3" aria-hidden="true" />
                <span>Audit #{activeAuditId} Active</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>SQLite Persistent Engine</span>
            </span>
          </div>
        </div>

        {/* Main Workspace Views */}
        {activeTab === 'engine' && (
          <div className="space-y-8">
            <ResumeAuditPanel
              selectedCandidate={selectedCandidate}
              targets={CORPORATE_TARGETS}
              selectedTarget={selectedTarget}
              latestAudit={latestAudit}
              onAuditComplete={handleAuditComplete}
              onOpenRoadmap={() => setActiveTab('roadmap')}
            />

            <VectorEngineSandbox
              candidates={candidates}
              targets={CORPORATE_TARGETS}
              selectedCandidate={selectedCandidate}
              selectedTarget={selectedTarget}
              analysis={analysis}
              onSelectCandidate={c => setSelectedCandidateId(c.id)}
              onSelectTarget={t => {
                setSelectedTargetId(t.id);
                setAuditedDeficitTokens(null);
              }}
              onAddSkill={handleAddSkill}
              onRemoveSkill={handleRemoveSkill}
              onResetCandidate={handleResetCandidate}
              isDark={isDark}
            />

            {/* Quick Multiplier Navigation Strip */}
            <div className="rounded-xl bg-white dark:bg-[#0f172a]/50 border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
              <div className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400 mb-4 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>5 Core Sovereign Multiplier Nodes (Deterministic Pipeline)</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {[
                  { id: 'node1', title: '1. TPO Stealth Router', desc: 'Bypasses 1-Job campus restrictions' },
                  { id: 'node2', title: '2. CGPA Skills Passport', desc: 'Cryptographic ES256 JWT proof' },
                  { id: 'node3', title: '3. Scam Syllabus Auditor', desc: 'Exposes ₹50k predatory traps' },
                  { id: 'node4', title: '4. Plagiarism Mutator', desc: '99.4% unique code generator' },
                  { id: 'node5', title: '5. Limbo State Machine', desc: 'Transforms delays to bridge cash' }
                ].map(node => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveTab(node.id)}
                    className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/80 hover:bg-indigo-50/60 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 text-left transition-colors flex flex-col justify-between min-h-[104px]"
                  >
                    <div>
                      <div className="text-xs font-mono font-bold text-slate-900 dark:text-white">{node.title}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">{node.desc}</div>
                    </div>
                    <div className="text-xs font-mono text-indigo-700 dark:text-indigo-400 mt-3 font-semibold">
                      Open Node →
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <InterviewSandbox
              target={selectedTarget}
              missingSkills={analysis.missingSkills}
              isDark={isDark}
            />
          </div>
        )}

        {activeTab === 'roadmap' && (
          <RemediationRoadmap
            activeAuditId={activeAuditId}
            latestAudit={latestAudit}
            deficitTokens={activeDeficitTokens}
            target={selectedTarget}
            onProceedToAst={() => setActiveTab('ast')}
            onRunAuditFirst={() => setActiveTab('engine')}
          />
        )}

        {activeTab === 'ast' && (
          <AstVerificationPanel
            activeAuditId={activeAuditId}
            candidate={selectedCandidate}
            target={selectedTarget}
            deficitTokens={activeDeficitTokens}
            initialCode={mutatedCodeDraft}
            latestAstResult={latestAstResult}
            onAstComplete={handleAstComplete}
            onOpenPassport={() => setActiveTab('node2')}
            onOpenDbInspector={() => setActiveTab('db')}
          />
        )}

        {activeTab === 'node1' && (
          <Node1TpoProxy
            candidate={selectedCandidate}
            target={selectedTarget}
          />
        )}

        {activeTab === 'node2' && (
          <Node2SkillsPassport
            candidate={selectedCandidate}
            verifiedSkills={latestAudit?.matched_tokens || analysis.intersectingSkills}
            issuedPassport={latestPassport}
          />
        )}

        {activeTab === 'node3' && <Node3SyllabusAuditor />}

        {activeTab === 'node4' && (
          <Node4PortfolioMutator
            candidate={selectedCandidate}
            target={selectedTarget}
            missingSkills={activeDeficitTokens}
            onSendToAstVerifier={code => {
              setMutatedCodeDraft(code);
              setActiveTab('ast');
            }}
          />
        )}

        {activeTab === 'node5' && (
          <Node5OnboardingLimbo
            candidate={selectedCandidate}
            onSkillAcquired={handleAddSkill}
          />
        )}

        {activeTab === 'interview' && (
          <InterviewSandbox
            target={selectedTarget}
            missingSkills={activeDeficitTokens}
            isDark={isDark}
          />
        )}

        {activeTab === 'db' && <DatabaseInspector />}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-[#020617] px-4 lg:px-8 py-5 text-xs font-mono text-slate-500 mt-auto transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-slate-600 dark:text-slate-400">
              SkillBridge · Student Career &amp; Skill-Gap Workspace
            </span>
          </div>

          <div className="flex items-center justify-center gap-4 text-slate-500 dark:text-slate-500">
            <span>Express Proxy + Flask FAISS/AST</span>
            <span aria-hidden="true">·</span>
            <span>SQLite Persistent Engine</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
