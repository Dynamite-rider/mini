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
  // Interactive live mini skill-gap preview state
  const [previewTargetId, setPreviewTargetId] = useState<string>(CORPORATE_TARGETS[0].id);
  const [previewSkills, setPreviewSkills] = useState<string[]>([
    'Python',
    'JavaScript',
    'React',
    'Git'
  ]);

  // Sign-in modal state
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
        'visitor-preview',
        previewTarget.id
      ),
    [previewSkills, previewTarget]
  );

  const togglePreviewSkill = (skill: string) => {
    setPreviewSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const openSignIn = (mode: 'demo' | 'custom' = 'demo') => {
    setAuthMode(mode);
    setCustomTargetId(previewTargetId);
    setFormError('');
    setShowAuthModal(true);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customName.trim();
    if (!trimmedName) {
      setFormError('Please enter your name to create a local profile.');
      return;
    }

    const parsedCgpa = Math.min(10, Math.max(0, Number(customCgpa) || 7.0));
    const initials = trimmedName
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() || '')
      .join('') || 'ST';

    const newProfile: CandidateProfile = {
      id: `student-${Date.now()}`,
      name: trimmedName,
      tierLabel: 'Custom Student Profile (Local Workspace)',
      college: customCollege.trim() || 'Engineering Campus (Self-Starter)',
      cgpa: Number(parsedCgpa.toFixed(1)),
      skills: previewSkills.length > 0 ? [...previewSkills] : ['Python', 'Git'],
      automationDisplaceability: previewAnalysis.calculatedDisplaceability,
      placementBlock: 'Building targeted off-campus portfolio to unlock top product roles',
      githubCommits: 120,
      githubRepos: 6,
      prMergedCount: 3,
      limboMonthsDelayed: 0,
      limboStatus: 'Active SkillBridge Learner',
      avatarSeed: initials
    };

    onSignInCustom(newProfile, customTargetId);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#020617] dark:text-slate-100 flex flex-col font-sans antialiased transition-colors duration-200">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#020617]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white inline-flex items-center justify-center shadow-xs">
              <Compass className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>SkillBridge</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#problem" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Why SkillBridge
            </a>
            <a href="#preview" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Live Skill Check
            </a>
            <a href="#tools" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Inside the Workspace
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              className="min-h-[44px] min-w-[44px] p-2.5 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" /> : <Moon className="w-4 h-4 text-indigo-600" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => openSignIn('demo')}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => openSignIn('custom')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors"
            >
              <span>Start Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#020617]">
          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                See what&apos;s actually missing between your resume and{' '}
                <span className="text-indigo-600 dark:text-indigo-400">top tech offers.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Stop guessing what companies want or paying ₹50,000 for copy-paste bootcamps.
                SkillBridge checks your exact skill gaps, exposes scam courses, generates unique
                portfolio projects, and helps you break out of low-paying campus placement traps.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => openSignIn('demo')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-colors"
                >
                  <span>Sign In with Demo Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="#preview"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-sm transition-colors"
                >
                  <span>Try Live Skill Check</span>
                </a>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white">Instant</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Local gap check, no waitlist</div>
                </div>
                <div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white">6 Tools</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Ready inside one workspace</div>
                </div>
                <div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white">₹0 Cost</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Runs right in your browser</div>
                </div>
              </div>
            </div>

            {/* Live Mini Skill-Gap Preview Card */}
            <div id="preview" className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold">
                      Live Interactive Preview
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Test your skill gap right now
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
                    <Compass className="w-3 h-3" aria-hidden="true" />
                    {previewAnalysis.p99CalcLatencyMs}ms
                  </span>
                </div>

                {/* Target Role Selector */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    1. Pick a target company &amp; role
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {CORPORATE_TARGETS.map(target => {
                      const active = target.id === previewTargetId;
                      return (
                        <button
                          key={target.id}
                          type="button"
                          onClick={() => setPreviewTargetId(target.id)}
                          className={`p-2.5 rounded-xl border text-left transition-colors ${
                            active
                              ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-950 dark:text-white'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                          }`}
                        >
                          <div className="text-xs font-bold truncate">{target.company}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {target.baseLPA.split(' Base')[0]}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Skill Toggle Chips */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      2. Click skills you already know
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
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
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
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
                <div className="rounded-xl bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Readiness for {previewTarget.roleTitle}
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                        {previewAnalysis.matchPercentage}% Match
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500 dark:text-slate-400">Missing skills</div>
                      <div className="text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                        {previewAnalysis.missingSkills.length} to learn
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 transition-all duration-300"
                      style={{ width: `${previewAnalysis.matchPercentage}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                    <div>
                      <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1.5">
                        You already cover ({previewAnalysis.intersectingSkills.length})
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {previewAnalysis.intersectingSkills.length > 0 ? (
                          previewAnalysis.intersectingSkills.map(s => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                            >
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400">Select skills above to match</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="font-semibold text-amber-700 dark:text-amber-400 mb-1.5">
                        Focus on next ({previewAnalysis.missingSkills.length})
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {previewAnalysis.missingSkills.length > 0 ? (
                          previewAnalysis.missingSkills.map(s => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60"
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
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
                >
                  <span>Take These Skills Into Full Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Simple Problem -> Solution Strip */}
        <section id="problem" className="max-w-7xl mx-auto px-4 lg:px-8 py-14 space-y-8">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold">
              What SkillBridge Solves
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Three common roadblocks holding students back, solved in one place.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 inline-flex items-center justify-center">
                <SearchCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                &ldquo;Why am I getting rejected?&rdquo;
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Instead of generic advice, compare your resume against real Stripe, JPMorgan, and
                Uber backend roles to see the exact 2–3 production skills you&apos;re missing.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 inline-flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                &ldquo;Should I pay ₹50k for this course?&rdquo;
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Check any bootcamp syllabus before spending money. Catch hidden ISAs, outdated
                tutorials, and copy-paste clones, and get free open-source learning paths instead.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 inline-flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                &ldquo;My college or offer is holding me back.&rdquo;
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Whether your campus placement cell restricts second offers or your joining date is
                delayed for months, unlock direct referral routes, verifiable proof, and paid bounties.
              </p>
            </div>
          </div>
        </section>

        {/* Built-in Tools Showcase */}
        <section
          id="tools"
          className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#020617] py-14"
        >
          <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <div className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold">
                  Already Built &amp; Ready After Sign-In
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  Everything inside your SkillBridge workspace
                </h2>
              </div>

              <button
                type="button"
                onClick={() => openSignIn('demo')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shrink-0 transition-colors"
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
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 inline-flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                        {tool.badge}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{tool.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {tool.summary}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Bottom Callout Banner */}
            <div className="rounded-2xl bg-indigo-600 text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-xl">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-100">
                  <Mic className="w-3.5 h-3.5" />
                  <span>Fast local sign-in · No password or email verification needed</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold">
                  Ready to explore with a demo student or your own profile?
                </h3>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openSignIn('demo')}
                  className="px-5 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 font-semibold text-sm transition-colors"
                >
                  Pick Demo Profile
                </button>
                <button
                  type="button"
                  onClick={() => openSignIn('custom')}
                  className="px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 border border-indigo-400/50 text-white font-semibold text-sm transition-colors"
                >
                  Create Student Profile
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#020617] px-4 lg:px-8 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
            <Compass className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>SkillBridge · Student Career &amp; Skill-Gap Workspace</span>
          </div>
          <div>Runs locally in your browser · Instant demo &amp; custom sign-in</div>
        </div>
      </footer>

      {/* Fast Local Sign-In Modal */}
      {showAuthModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 id="auth-modal-title" className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Sign in to SkillBridge
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Instant local sign-in, saved right in your browser.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                aria-label="Close sign-in dialog"
                className="min-h-[44px] min-w-[44px] p-2 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="px-6 pt-4">
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => setAuthMode('demo')}
                  className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                    authMode === 'demo'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  1-Click Demo Profiles
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('custom')}
                  className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                    authMode === 'custom'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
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
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Choose a realistic student profile to test every tool immediately:
                  </p>

                  {CANDIDATE_PROFILES.map(profile => (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => onSignInDemo(profile.id, previewTargetId)}
                      className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 text-left transition-colors group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold text-sm inline-flex items-center justify-center shrink-0">
                            {profile.avatarSeed}
                          </span>
                          <div>
                            <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                              <span>{profile.name}</span>
                              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                                {profile.cgpa} CGPA
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {profile.tierLabel}
                            </div>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform shrink-0">
                          Continue <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5">
                        {profile.placementBlock}
                      </p>

                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {profile.skills.map(skill => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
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
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        value={customName}
                        onChange={e => setCustomName(e.target.value)}
                        placeholder="e.g. Priya Sharma"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus-visible:outline-2 focus-visible:outline-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Current CGPA
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        value={customCgpa}
                        onChange={e => setCustomCgpa(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus-visible:outline-2 focus-visible:outline-indigo-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      College / University (Optional)
                    </label>
                    <input
                      type="text"
                      value={customCollege}
                      onChange={e => setCustomCollege(e.target.value)}
                      placeholder="e.g. Tier-3 Engineering College"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus-visible:outline-2 focus-visible:outline-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Target Dream Role
                    </label>
                    <select
                      value={customTargetId}
                      onChange={e => setCustomTargetId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus-visible:outline-2 focus-visible:outline-indigo-600"
                    >
                      {CORPORATE_TARGETS.map(target => (
                        <option key={target.id} value={target.id}>
                          {target.company} ({target.roleTitle})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 text-xs text-indigo-900 dark:text-indigo-200 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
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
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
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
