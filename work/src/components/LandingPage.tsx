import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileCheck2,
  GitBranch,
  Layers,
  Mic,
  Moon,
  SearchCheck,
  ShieldAlert,
  Sun,
  UserCheck,
  Wallet,
  X
} from 'lucide-react';
import { CANDIDATE_PROFILES, CORPORATE_TARGETS } from '../data/mockData';
import { CandidateProfile } from '../types';
import { computeDeficitAnalysis } from '../utils/engine';
import { BrandLogo } from './BrandLogo';
import { SpotlightCard } from './ui/SpotlightCard';

interface LandingPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onSignInDemo: (candidateId: string, targetId: string) => void;
  onSignInCustom: (profile: CandidateProfile, targetId: string) => void;
}

const PREVIEW_SKILL_OPTIONS = [
  'Python',
  'JavaScript',
  'React',
  'FastAPI',
  'Docker',
  'PostgreSQL',
  'Kafka',
  'Kubernetes',
  'Git',
  'Linux',
  'CI/CD Pipeline',
  'Go'
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Resume Check',
    summary: 'Match your resume against real Tier-1 GCC engineering benchmarks via FAISS vector search and isolate exact missing skills.'
  },
  {
    step: '02',
    title: 'Build Plan',
    summary: 'Follow a focused remediation roadmap and generate original, non-boilerplate system architectures tailored to your target role.'
  },
  {
    step: '03',
    title: 'Verify Code',
    summary: 'Run Tree-Sitter AST structural verification across 6 languages to prove originality and mint a SHA-256 Skills Passport.'
  },
  {
    step: '04',
    title: 'Saved Records',
    summary: 'Inspect every audit, AST verification run, and issued cryptographic credential persisted locally in SQLite WAL mode.'
  }
];

const WORKSPACE_TOOLS = [
  {
    icon: Compass,
    title: 'Skill-Gap Finder',
    badge: 'Core Engine',
    summary: 'Compare your current skills with real ₹26L–₹48L job descriptions and see your exact missing topics in under 100ms.'
  },
  {
    icon: ShieldAlert,
    title: 'Scam Bootcamp Checker',
    badge: 'Save ₹50,000+',
    summary: 'Paste any paid course or ISA bootcamp to catch fake placement claims, copy-paste projects, and get free alternatives.'
  },
  {
    icon: GitBranch,
    title: 'Unique Project Builder',
    badge: 'Stand Out',
    summary: 'Generate non-plagiarized, real-world system architectures tailored to your target company instead of generic Todo clones.'
  },
  {
    icon: FileCheck2,
    title: 'Verified Skills Passport',
    badge: 'Beyond CGPA',
    summary: 'Turn your real GitHub commits and verified skills into a cryptographic proof link when your college tier or CGPA holds you back.'
  },
  {
    icon: Layers,
    title: 'Campus Placement Bypass',
    badge: 'Smart Routing',
    summary: 'See clean off-campus referral and direct application strategies if your college locks you into a low-paying service bond.'
  },
  {
    icon: Wallet,
    title: 'Offer-Delay Bridge & Mock Interviews',
    badge: 'Earn + Practice',
    summary: 'Find paid open-source bounties while waiting on delayed joining letters, plus practice live technical answers with AI feedback.'
  }
];

export const LandingPage: React.FC<LandingPageProps> = ({
  isDark,
  onToggleTheme,
  onSignInDemo,
  onSignInCustom
}) => {
  const [previewTargetId, setPreviewTargetId] = useState<string>(CORPORATE_TARGETS[0].id);
  const [previewSkills, setPreviewSkills] = useState<string[]>([
    'Python',
    'JavaScript',
    'React',
    'Git'
  ]);

  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'demo' | 'custom'>('demo');
  const [customName, setCustomName] = useState<string>('');
  const [customCollege, setCustomCollege] = useState<string>('');
  const [customCgpa, setCustomCgpa] = useState<string>('7.4');
  const [customTargetId, setCustomTargetId] = useState<string>(CORPORATE_TARGETS[0].id);
  const [formError, setFormError] = useState<string>('');

  useEffect(() => {
    if (!showAuthModal) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowAuthModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showAuthModal]);

  const previewTarget = useMemo(
    () => CORPORATE_TARGETS.find(t => t.id === previewTargetId) || CORPORATE_TARGETS[0],
    [previewTargetId]
  );

  const previewAnalysis = useMemo(
    () =>
      computeDeficitAnalysis(
        previewSkills,
        previewTarget.requirements,
        'preview-user',
        previewTarget.id
      ),
    [previewSkills, previewTarget]
  );

  const togglePreviewSkill = (skill: string) => {
    setPreviewSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const openSignIn = (mode: 'demo' | 'custom') => {
    setAuthMode(mode);
    setCustomTargetId(previewTargetId);
    setFormError('');
    setShowAuthModal(true);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customName.trim();
    if (!trimmedName) {
      setFormError('Please enter your name to create your local workspace.');
      return;
    }

    const parsedCgpa = Number.parseFloat(customCgpa);
    const validCgpa = Number.isFinite(parsedCgpa)
      ? Math.min(10, Math.max(0, Number(parsedCgpa.toFixed(2))))
      : 7.4;

    const initials = trimmedName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0].toUpperCase())
      .join('');

    const customProfile: CandidateProfile = {
      id: `custom-${Date.now()}`,
      name: trimmedName,
      avatarSeed: initials || 'ST',
      tierLabel: 'Engineering Student · Custom Profile',
      college: customCollege.trim() || 'Independent Engineering Track',
      cgpa: validCgpa,
      skills: previewSkills.length > 0 ? previewSkills : ['Python', 'Git'],
      automationDisplaceability: 45,
      githubCommits: 42,
      githubRepos: 4,
      prMergedCount: 6,
      limboMonthsDelayed: 0,
      placementBlock: 'Custom student session — compare your skills directly with GCC roles.',
      limboStatus: 'Active Vero Learner',
    };

    setShowAuthModal(false);
    onSignInCustom(customProfile, customTargetId);
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA] text-[#0C0C0B] dark:bg-[#0C0C0B] dark:text-[#F4F1EA] flex flex-col font-sans antialiased transition-colors duration-200 selection:bg-[#FF4F17] selection:text-white">
      {/* Top Specular Glass Navigation */}
      <header className="sticky top-0 z-40 bg-[#F4F1EA]/85 dark:bg-[#0C0C0B]/80 backdrop-blur-xl border-b border-[#E2DED5] dark:border-[#272724] px-4 lg:px-8">
        <div className="max-w-7xl mx-auto h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-[#0C0C0B] dark:text-[#F4F1EA]"
          >
            <BrandLogo className="w-7 h-7 shrink-0" />
            <span className="font-display font-semibold tracking-tight text-lg">Vero</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57554E] dark:text-[#A19E95]">
            <a href="#workflow" className="hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA] transition-colors">
              Workflow
            </a>
            <a href="#problem" className="hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA] transition-colors">
              Why Vero
            </a>
            <a href="#preview" className="hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA] transition-colors">
              Live Skill Check
            </a>
            <a href="#tools" className="hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA] transition-colors">
              Workspace
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              className="min-h-[44px] min-w-[44px] p-2.5 inline-flex items-center justify-center rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-white dark:bg-[#151513] text-[#0C0C0B] dark:text-[#F4F1EA] hover:bg-[#ECE8DF] dark:hover:bg-[#1C1C19] dark:hover:border-[#3D3C37] transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#FF4F17]" aria-hidden="true" /> : <Moon className="w-4 h-4 text-[#0C0C0B]" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => openSignIn('demo')}
              className="min-h-[44px] px-4 py-2 rounded-lg text-sm font-medium text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA] hover:bg-white dark:hover:bg-[#151513] transition-colors"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => openSignIn('custom')}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white transition-colors"
            >
              <span>Start Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#E2DED5] dark:border-[#272724] bg-[#F4F1EA] dark:bg-[#0C0C0B]">
          <div className="max-w-7xl mx-auto px-4 lg:px-8 pt-10 lg:pt-14 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E2DED5] dark:border-[#272724] bg-white dark:bg-[#151513] text-[11px] font-mono uppercase tracking-[0.14em] text-[#57554E] dark:text-[#A19E95]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF4F17]" aria-hidden="true" />
                <span>VERO · VERIFIED ENGINEERING PROOF</span>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl lg:text-[64px] xl:text-[72px] font-semibold leading-[1.03] tracking-[-0.03em] text-[#0C0C0B] dark:text-[#F4F1EA]">
                Verified code over{' '}
                <span className="font-serif italic font-normal text-[#FF4F17]">resume claims.</span>
              </h1>

              <p className="max-w-xl text-base lg:text-lg text-[#57554E] dark:text-[#A19E95] leading-relaxed">
                Stop guessing what companies want or paying ₹50,000 for copy-paste bootcamps.
                Vero checks your exact skill gaps, exposes scam courses, and mints cryptographic proof of work.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => openSignIn('demo')}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white font-medium text-sm transition-colors"
                >
                  <span>Sign In with Demo Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="#preview"
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E2DED5] dark:border-[#272724] bg-white dark:bg-[#151513] hover:bg-[#ECE8DF] dark:hover:bg-[#1C1C19] dark:hover:border-[#3D3C37] text-[#0C0C0B] dark:text-[#F4F1EA] font-medium text-sm transition-colors"
                >
                  <span>Try Live Skill Check</span>
                </a>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-5 border-t border-[#E2DED5] dark:border-[#272724]">
                <div>
                  <div className="text-xl font-display font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
                    {CORPORATE_TARGETS.length} GCCs
                  </div>
                  <div className="text-xs text-[#78756C] dark:text-[#6E6B63]">Indexed in FAISS HNSW</div>
                </div>
                <div>
                  <div className="text-xl font-display font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
                    384-D
                  </div>
                  <div className="text-xs text-[#78756C] dark:text-[#6E6B63]">Tree-Sitter AST · 6 Langs</div>
                </div>
                <div>
                  <div className="text-xl font-display font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
                    ₹0 Cost
                  </div>
                  <div className="text-xs text-[#78756C] dark:text-[#6E6B63]">Local-first SQLite WAL</div>
                </div>
              </div>
            </div>

            {/* Live Mini Skill-Gap Preview Card */}
            <div id="preview" className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E2DED5] dark:border-[#272724] dark:border-t-white/10 bg-white dark:bg-[#151513] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
                      Vector Deficit Preview (JD \ R)
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400">
                    <Compass className="w-3 h-3" aria-hidden="true" />
                    {previewAnalysis.p99CalcLatencyMs}ms
                  </span>
                </div>

                {/* Target Role Selector */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#57554E] dark:text-[#A19E95]">
                    1. Pick a target company &amp; role
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {CORPORATE_TARGETS.map(target => {
                      const active = target.id === previewTargetId;
                      return (
                        <button
                          key={target.id}
                          type="button"
                          onClick={() => setPreviewTargetId(target.id)}
                          className={`p-2.5 rounded-xl border text-left text-xs transition-colors ${
                            active
                              ? 'border-[#FF4F17] bg-[#ECE8DF] dark:bg-[#1C1C19] text-[#0C0C0B] dark:text-[#F4F1EA]'
                              : 'border-[#E2DED5] dark:border-[#272724] bg-[#ECE8DF]/50 dark:bg-[#1C1C19]/60 text-[#57554E] dark:text-[#A19E95] hover:border-[#C8C3B8] dark:hover:border-[#3D3C37]'
                          }`}
                        >
                          <div className="text-xs font-bold truncate">{target.company}</div>
                          <div className="text-[11px] text-[#57554E] dark:text-[#A19E95] truncate mt-0.5 font-mono">
                            {target.baseLPA.split(' Base')[0]}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Skill Toggle Chips */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#57554E] dark:text-[#A19E95]">
                      2. Click skills you already know
                    </span>
                    <span className="font-mono text-[#57554E] dark:text-[#A19E95]">
                      {previewSkills.length} selected
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PREVIEW_SKILL_OPTIONS.map(skill => {
                      const selected = previewSkills.includes(skill);
                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => togglePreviewSkill(skill)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                            selected
                              ? 'bg-[#0C0C0B] border-[#0C0C0B] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:border-[#F4F1EA] dark:text-[#0C0C0B]'
                              : 'bg-[#ECE8DF]/60 dark:bg-[#1C1C19] border-[#E2DED5] dark:border-[#272724] text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA] dark:hover:border-[#3D3C37]'
                          }`}
                        >
                          {selected ? '✓ ' : '+ '}
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Computed Results */}
                <div className="rounded-xl bg-[#ECE8DF]/60 dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-[#57554E] dark:text-[#A19E95]">
                        Readiness for {previewTarget.roleTitle}
                      </div>
                      <div className="text-xl font-display font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA] tabular-nums">
                        {previewAnalysis.matchPercentage}% Match
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-[#57554E] dark:text-[#A19E95]">Missing skills</div>
                      <div className="text-base font-display font-semibold tracking-[-0.025em] text-[#FF4F17] tabular-nums">
                        {previewAnalysis.missingSkills.length} to learn
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-1.5 rounded-full bg-[#E2DED5] dark:bg-[#272724] overflow-hidden">
                    <div
                      className="h-full bg-[#FF4F17] transition-all duration-300"
                      style={{ width: `${previewAnalysis.matchPercentage}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5 text-xs">
                    <div>
                      <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                        You already cover ({previewAnalysis.intersectingSkills.length})
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {previewAnalysis.intersectingSkills.length > 0 ? (
                          previewAnalysis.intersectingSkills.map(s => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded font-mono text-[11px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30"
                            >
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-[#57554E] dark:text-[#A19E95]">Select skills above to match</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="font-semibold text-rose-600 dark:text-rose-400 mb-1">
                        Focus on next ({previewAnalysis.missingSkills.length})
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {previewAnalysis.missingSkills.length > 0 ? (
                          previewAnalysis.missingSkills.map(s => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded font-mono text-[11px] bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                            >
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                            All required skills covered!
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openSignIn('custom')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white text-sm font-medium transition-colors"
                >
                  <span>Take These Skills Into Full Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4-Step Verification Workflow (SpotlightCards) */}
        <section id="workflow" className="max-w-7xl mx-auto px-4 lg:px-8 pt-14 pb-6 space-y-6">
          <div className="max-w-2xl space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#FF4F17] font-semibold">
              4-Stage Proof Pipeline
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
              From raw resume to verified{' '}
              <span className="font-serif italic font-normal text-[#FF4F17]">cryptographic proof.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORKFLOW_STEPS.map(item => (
              <SpotlightCard key={item.step} className="p-5 h-full">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] font-semibold text-[#FF4F17]">
                    <span>STEP {item.step}</span>
                  </div>
                  <h3 className="font-display text-base font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">{item.title}</h3>
                  <p className="text-sm text-[#57554E] dark:text-[#A19E95] leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </section>

        {/* Simple Problem -> Solution Strip */}
        <section id="problem" className="max-w-7xl mx-auto px-4 lg:px-8 py-14 space-y-8">
          <div className="max-w-2xl space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#FF4F17] font-semibold">
              What Vero Solves
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
              Three common roadblocks holding students back, solved in one place.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 inline-flex items-center justify-center">
                <SearchCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0C0C0B] dark:text-[#F4F1EA]">
                &ldquo;Why am I getting rejected?&rdquo;
              </h3>
              <p className="text-sm text-[#57554E] dark:text-[#A19E95] leading-relaxed">
                Instead of generic advice, compare your resume against real Stripe, Amazon, CRED,
                Razorpay, Uber, and Zomato backend roles to isolate the exact missing tokens.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#FF4F17]/10 text-[#FF4F17] inline-flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0C0C0B] dark:text-[#F4F1EA]">
                &ldquo;Should I pay ₹50k for this course?&rdquo;
              </h3>
              <p className="text-sm text-[#57554E] dark:text-[#A19E95] leading-relaxed">
                Check any bootcamp syllabus before spending money. Catch hidden ISAs, outdated
                tutorials, and copy-paste clones, and get free open-source learning paths instead.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 inline-flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0C0C0B] dark:text-[#F4F1EA]">
                &ldquo;My college or offer is holding me back.&rdquo;
              </h3>
              <p className="text-sm text-[#57554E] dark:text-[#A19E95] leading-relaxed">
                Whether your campus placement cell restricts second offers or your joining date is
                delayed for months, unlock direct referral routes, verifiable proof, and paid bounties.
              </p>
            </div>
          </div>
        </section>

        {/* Built-in Tools Showcase */}
        <section
          id="tools"
          className="border-t border-[#E2DED5] dark:border-[#272724] bg-white dark:bg-[#151513] py-14"
        >
          <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#FF4F17] font-semibold">
                  Already Built &amp; Ready After Sign-In
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
                  Everything inside your Vero workspace
                </h2>
              </div>

              <button
                type="button"
                onClick={() => openSignIn('demo')}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white text-sm font-medium shrink-0 transition-colors"
              >
                <span>Enter Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {WORKSPACE_TOOLS.map(tool => {
                const Icon = tool.icon;
                return (
                  <div
                    key={tool.title}
                    className="p-5 rounded-2xl border border-[#E2DED5] dark:border-[#272724] bg-[#F4F1EA]/60 dark:bg-[#1C1C19] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-9 h-9 rounded-lg bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] text-[#0C0C0B] dark:text-[#F4F1EA] inline-flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] text-[#57554E] dark:text-[#A19E95]">
                        {tool.badge}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0C0C0B] dark:text-[#F4F1EA]">{tool.title}</h3>
                    <p className="text-sm text-[#57554E] dark:text-[#A19E95] leading-relaxed">
                      {tool.summary}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Bottom Callout Banner */}
            <div className="rounded-2xl bg-[#0C0C0B] dark:bg-[#0C0C0B] border border-[#272724] text-[#F4F1EA] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-xl">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#A19E95]">
                  <Mic className="w-3.5 h-3.5 text-[#FF4F17]" />
                  <span>Fast local sign-in · No password or email verification needed</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[#F4F1EA]">
                  Ready to explore with a demo student or your own profile?
                </h3>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openSignIn('demo')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F4F1EA] text-[#0C0C0B] hover:bg-white font-medium text-sm transition-colors"
                >
                  Pick Demo Profile
                </button>
                <button
                  type="button"
                  onClick={() => openSignIn('custom')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#151513] hover:bg-[#1C1C19] border border-[#272724] hover:border-[#3D3C37] text-[#F4F1EA] font-medium text-sm transition-colors"
                >
                  Create Student Profile
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E2DED5] dark:border-[#272724] bg-[#F4F1EA] dark:bg-[#0C0C0B] px-4 lg:px-8 py-6 text-xs text-[#78756C] dark:text-[#6E6B63]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-display font-semibold tracking-tight text-[#0C0C0B] dark:text-[#F4F1EA]">
            <BrandLogo className="w-5 h-5 shrink-0" />
            <span>Vero · Verified Engineering Proof</span>
          </div>
          <div className="font-mono text-[11px]">Runs locally in your browser · Instant demo &amp; custom sign-in</div>
        </div>
      </footer>

      {/* Fast Local Sign-In Modal */}
      {showAuthModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C0C0B]/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] dark:border-t-white/10 overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2DED5] dark:border-[#272724]">
              <div>
                <h2 id="auth-modal-title" className="font-display text-lg font-semibold tracking-[-0.025em] text-[#0C0C0B] dark:text-[#F4F1EA]">
                  Sign in to Vero
                </h2>
                <p className="text-xs text-[#57554E] dark:text-[#A19E95]">
                  Instant local sign-in, saved right in your browser.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                aria-label="Close sign-in dialog"
                className="min-h-[44px] min-w-[44px] p-2 inline-flex items-center justify-center rounded-lg text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA] hover:bg-[#F4F1EA] dark:hover:bg-[#1C1C19]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="px-6 pt-4">
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F4F1EA] dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724]">
                <button
                  type="button"
                  onClick={() => setAuthMode('demo')}
                  className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                    authMode === 'demo'
                      ? 'bg-white dark:bg-[#151513] text-[#0C0C0B] dark:text-[#F4F1EA]'
                      : 'text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  1-Click Demo Profiles
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('custom')}
                  className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                    authMode === 'custom'
                      ? 'bg-white dark:bg-[#151513] text-[#0C0C0B] dark:text-[#F4F1EA]'
                      : 'text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  Create Your Profile
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {authMode === 'demo' ? (
                <div className="space-y-3">
                  <p className="text-xs text-[#57554E] dark:text-[#A19E95]">
                    Choose a realistic student profile to test every tool immediately:
                  </p>

                  {CANDIDATE_PROFILES.map(profile => (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => onSignInDemo(profile.id, previewTargetId)}
                      className="w-full p-4 rounded-xl border border-[#E2DED5] dark:border-[#272724] bg-[#F4F1EA]/60 dark:bg-[#1C1C19] hover:border-[#FF4F17] text-left transition-colors group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 rounded-full bg-[#0C0C0B] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] font-mono font-bold text-sm inline-flex items-center justify-center shrink-0">
                            {profile.avatarSeed}
                          </span>
                          <div>
                            <div className="text-sm font-bold text-[#0C0C0B] dark:text-[#F4F1EA] flex items-center gap-2">
                              <span>{profile.name}</span>
                              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] text-[#57554E] dark:text-[#A19E95]">
                                {profile.cgpa} CGPA
                              </span>
                            </div>
                            <div className="text-xs text-[#57554E] dark:text-[#A19E95]">
                              {profile.tierLabel}
                            </div>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF4F17] group-hover:translate-x-0.5 transition-transform shrink-0">
                          Continue <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      <p className="text-xs text-[#57554E] dark:text-[#A19E95] mt-2.5">
                        {profile.placementBlock}
                      </p>

                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {profile.skills.map(skill => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded text-[11px] font-mono bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] text-[#0C0C0B] dark:text-[#F4F1EA]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <form onSubmit={handleCustomSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#57554E] dark:text-[#A19E95] mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        value={customName}
                        onChange={e => setCustomName(e.target.value)}
                        placeholder="e.g. Priya Sharma"
                        className="w-full px-3 py-2 rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-white dark:bg-[#1C1C19] text-sm text-[#0C0C0B] dark:text-[#F4F1EA] focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#57554E] dark:text-[#A19E95] mb-1">
                        Current CGPA
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        value={customCgpa}
                        onChange={e => setCustomCgpa(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-white dark:bg-[#1C1C19] text-sm font-mono text-[#0C0C0B] dark:text-[#F4F1EA] focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#57554E] dark:text-[#A19E95] mb-1">
                      College / University (Optional)
                    </label>
                    <input
                      type="text"
                      value={customCollege}
                      onChange={e => setCustomCollege(e.target.value)}
                      placeholder="e.g. Tier-3 Engineering College"
                      className="w-full px-3 py-2 rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-white dark:bg-[#1C1C19] text-sm text-[#0C0C0B] dark:text-[#F4F1EA] focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#57554E] dark:text-[#A19E95] mb-1">
                      Target Dream Role
                    </label>
                    <select
                      value={customTargetId}
                      onChange={e => setCustomTargetId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-white dark:bg-[#1C1C19] text-sm text-[#0C0C0B] dark:text-[#F4F1EA] focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
                    >
                      {CORPORATE_TARGETS.map(target => (
                        <option key={target.id} value={target.id}>
                          {target.company} ({target.roleTitle})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F4F1EA] dark:bg-[#1C1C19] border border-[#E2DED5] dark:border-[#272724] text-xs text-[#0C0C0B] dark:text-[#F4F1EA] flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      Your <strong>{previewSkills.length} selected skills</strong> from the live
                      preview ({previewSkills.join(', ') || 'Python, Git'}) will be loaded into the
                      workspace automatically.
                    </span>
                  </div>

                  {formError && (
                    <div className="text-xs font-medium text-rose-600 dark:text-rose-400">
                      {formError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0C0C0B] text-[#F4F1EA] hover:bg-[#1C1C19] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] dark:hover:bg-white text-sm font-medium transition-colors"
                  >
                    <span>Sign In &amp; Open Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
