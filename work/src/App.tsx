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
import { CheckCircle2 } from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';

const SESSION_STORAGE_KEY = 'vero_session';
const THEME_STORAGE_KEY = 'vero_theme';

function loadInitialDarkMode(): boolean {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light') return false;
    if (saved === 'dark') return true;
  } catch {
    // Ignore storage errors
  }
  return true;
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

const STEP_META: Record<string, { step: string; summary: string }> = {
  resume: { step: 'Step 1 of 4 · Resume Check', summary: 'Match your resume against target roles and find missing skills.' },
  build: { step: 'Step 2 of 4 · Build Plan', summary: 'Follow a focused build plan and generate starter project code.' },
  verify: { step: 'Step 3 of 4 · Verify Code', summary: 'Check your code for originality and earn a verified profile.' },
  records: { step: 'Step 4 of 4 · Saved Records', summary: 'View saved checks, verifications, and verified profiles.' },
  'skills-explorer': { step: 'Extra Tool · Interactive Skill Explorer', summary: 'Explore how individual skills change your role match.' },
  node1: { step: 'Extra Tool · Direct Referral Simulator', summary: 'Practice off-campus referral routing outside campus restrictions.' },
  node3: { step: 'Extra Tool · Course Scam Checker', summary: 'Inspect paid courses for low-value templates and discover free docs.' },
  node5: { step: 'Extra Tool · Delay Bridge Tasks', summary: 'Explore paid open-source tasks while waiting on joining dates.' },
  interview: { step: 'Extra Tool · Mock Interview Practice', summary: 'Practice explaining system concepts for your missing skills.' },
};

export default function App() {
  const initialSession = useMemo(() => loadStoredSession(), []);
  const [isSignedIn, setIsSignedIn] = useState<boolean>(Boolean(initialSession));
  const [activeTab, setActiveTab] = useState<string>('resume');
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

  // End-to-end state handoffs across Steps 1 -> 2 -> 3 -> 4
  const [activeAuditId, setActiveAuditId] = useState<number | null>(null);
  const [latestAudit, setLatestAudit] = useState<ResumeAuditResult | null>(null);
  const [auditedDeficitTokens, setAuditedDeficitTokens] = useState<string[] | null>(null);
  const [latestAstResult, setLatestAstResult] = useState<AstVerificationResult | null>(null);
  const [latestPassport, setLatestPassport] = useState<SkillsPassportDbRecord | null>(null);
  const [mutatedCodeDraft, setMutatedCodeDraft] = useState<string | null>(null);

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

  const handleAddSkill = (skillName: string) => {
    const trimmed = skillName.trim();
    if (!trimmed) return;
    setCandidates(prev =>
      prev.map(c => {
        if (c.id === selectedCandidate.id) {
          const exists = c.skills.some(s => s.toLowerCase() === trimmed.toLowerCase());
          if (exists) return c;
          return { ...c, skills: [...c.skills, trimmed] };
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
            skills: c.skills.filter(s => s.toLowerCase() !== skillName.toLowerCase()),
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
    setActiveTab('resume');
    setIsSignedIn(true);
    try {
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ candidateId, targetId } satisfies StoredSession)
      );
    } catch {
      // Ignore storage errors
    }
  };

  const handleSignInCustom = (profile: CandidateProfile, targetId: string) => {
    setCandidates([profile, ...CANDIDATE_PROFILES]);
    setSelectedCandidateId(profile.id);
    setSelectedTargetId(targetId);
    setActiveTab('resume');
    setIsSignedIn(true);
    try {
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({
          candidateId: profile.id,
          targetId,
          customProfile: profile,
        } satisfies StoredSession)
      );
    } catch {
      // Ignore storage errors
    }
  };

  const handleSignOut = () => {
    setIsSignedIn(false);
    setActiveTab('resume');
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

  const currentMeta = STEP_META[activeTab] || STEP_META.resume;

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#0C0C0B] dark:bg-[#0C0C0B] dark:text-[#F4F1EA] flex flex-col selection:bg-[#FF4F17] selection:text-white font-sans antialiased transition-colors duration-200">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isDark={isDark}
        onToggleTheme={() => setIsDark(prev => !prev)}
        userName={selectedCandidate.name}
        userAvatar={selectedCandidate.avatarSeed}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 max-w-6xl mx-auto px-4 lg:px-8 py-8 w-full space-y-8">
        {/* Trunk Test Context Strip: where you are + linked session state */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#E2DED5] dark:border-[#272724]">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] font-semibold text-[#FF4F17]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF4F17]" aria-hidden="true" />
              <span>{currentMeta.step}</span>
            </div>
            <p className="text-sm text-[#57554E] dark:text-[#A19E95] mt-1">
              {currentMeta.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
            <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] text-[#0C0C0B] dark:text-[#F4F1EA]">
              Target: <strong className="font-semibold">{latestAudit?.company || selectedTarget.company}</strong>
            </span>
            {activeAuditId !== null && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-medium font-mono">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Resume Check #{activeAuditId} Linked</span>
              </span>
            )}
          </div>
        </div>

        {/* Step 1: Resume Check */}
        {activeTab === 'resume' && (
          <ResumeAuditPanel
            selectedCandidate={selectedCandidate}
            targets={CORPORATE_TARGETS}
            selectedTarget={selectedTarget}
            latestAudit={latestAudit}
            onAuditComplete={handleAuditComplete}
            onOpenRoadmap={() => setActiveTab('build')}
          />
        )}

        {/* Step 2: Build Plan (Remediation Roadmap + Starter Project Generator) */}
        {activeTab === 'build' && (
          <div className="space-y-8">
            <RemediationRoadmap
              activeAuditId={activeAuditId}
              latestAudit={latestAudit}
              deficitTokens={activeDeficitTokens}
              target={selectedTarget}
              onProceedToAst={() => setActiveTab('verify')}
              onRunAuditFirst={() => setActiveTab('resume')}
            />

            <Node4PortfolioMutator
              candidate={selectedCandidate}
              target={selectedTarget}
              missingSkills={activeDeficitTokens}
              onSendToAstVerifier={code => {
                setMutatedCodeDraft(code);
                setActiveTab('verify');
              }}
            />
          </div>
        )}

        {/* Step 3: Verify Code (Code Originality Check + Verified Profile) */}
        {activeTab === 'verify' && (
          <div className="space-y-8">
            <AstVerificationPanel
              activeAuditId={activeAuditId}
              candidate={selectedCandidate}
              target={selectedTarget}
              deficitTokens={activeDeficitTokens}
              initialCode={mutatedCodeDraft}
              latestAstResult={latestAstResult}
              onAstComplete={handleAstComplete}
              onOpenPassport={() => setActiveTab('verify')}
              onOpenDbInspector={() => setActiveTab('records')}
              onOpenResumeCheck={() => setActiveTab('resume')}
            />

            {latestPassport && (
              <Node2SkillsPassport
                candidate={selectedCandidate}
                verifiedSkills={latestAudit?.matched_tokens || analysis.intersectingSkills}
                issuedPassport={latestPassport}
              />
            )}
          </div>
        )}

        {/* Step 4: Saved Records (SQLite Inspector) */}
        {activeTab === 'records' && <DatabaseInspector />}

        {/* Secondary / Practice Tools (from More Tools menu) */}
        {activeTab === 'skills-explorer' && (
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
        )}

        {activeTab === 'node1' && (
          <Node1TpoProxy candidate={selectedCandidate} target={selectedTarget} />
        )}

        {activeTab === 'node3' && <Node3SyllabusAuditor />}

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
      </main>

      <footer className="border-t border-[#E2DED5] dark:border-[#272724] bg-[#F4F1EA] dark:bg-[#0C0C0B] px-4 lg:px-8 py-5 text-xs text-[#78756C] dark:text-[#6E6B63] mt-auto transition-colors">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[#0C0C0B] dark:text-[#F4F1EA] font-display font-semibold tracking-tight">
            <BrandLogo className="w-5 h-5 shrink-0" />
            <span>Vero · Verified Engineering Proof</span>
          </div>
          <div className="font-mono text-[11px] text-[#78756C] dark:text-[#6E6B63]">
            Local resume matching · Tree-Sitter AST · SQLite WAL
          </div>
        </div>
      </footer>
    </div>
  );
}
