import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Compass, LogOut, Menu, Moon, Sun, X } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  userName?: string;
  userAvatar?: string;
  onSignOut?: () => void;
}

const CORE_STEPS = [
  { id: 'resume', label: '1. Resume Check' },
  { id: 'build', label: '2. Build Plan' },
  { id: 'verify', label: '3. Verify Code' },
  { id: 'records', label: '4. Saved Records' }
];

const MORE_TOOLS = [
  { id: 'skills-explorer', label: 'Interactive Skill Explorer' },
  { id: 'node3', label: 'Course Scam Checker' },
  { id: 'node1', label: 'Direct Referral Simulator' },
  { id: 'node5', label: 'Delay Bridge Tasks' },
  { id: 'interview', label: 'Mock Interview Practice' }
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  isDark,
  onToggleTheme,
  userName,
  userAvatar,
  onSignOut
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  const isMoreToolActive = MORE_TOOLS.some(item => item.id === activeTab);

  useEffect(() => {
    if (!moreMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreMenuOpen(false);
      }
    };

    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreMenuOpen]);

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setMoreMenuOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-[#020617]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 transition-colors">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 min-h-[64px] py-1.5">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleSelectTab('resume')}
          className="inline-flex items-center gap-2.5 min-h-[44px] px-1 text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600 rounded-lg"
        >
          <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white inline-flex items-center justify-center">
            <Compass className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>SkillBridge</span>
        </button>

        {/* Linear 4-Step Workflow + More Tools Dropdown */}
        <nav aria-label="Primary 4-Step Workflow" className="hidden lg:flex items-center gap-1.5">
          {CORE_STEPS.map(step => {
            const isActive = activeTab === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleSelectTab(step.id)}
                className={`px-3.5 py-2 min-h-[44px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/70'
                }`}
              >
                {step.label}
              </button>
            );
          })}

          <div className="relative" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => setMoreMenuOpen(prev => !prev)}
              aria-expanded={moreMenuOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                isMoreToolActive
                  ? 'bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/70'
              }`}
            >
              <span>More Tools</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${moreMenuOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {moreMenuOpen && (
              <div
                role="menu"
                aria-label="Additional Practice and Simulation Tools"
                className="absolute right-0 mt-2 w-64 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-lg p-1.5 z-50"
              >
                {MORE_TOOLS.map(tool => {
                  const active = activeTab === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelectTab(tool.id)}
                      className={`w-full text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors ${
                        active
                          ? 'bg-indigo-600 text-white font-medium'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {tool.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {userName && (
            <div className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 min-h-[44px] rounded-lg bg-slate-100 dark:bg-[#090F1E] border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-semibold inline-flex items-center justify-center">
                {userAvatar || userName.slice(0, 2).toUpperCase()}
              </span>
              <span className="max-w-[120px] truncate">{userName}</span>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] min-w-[44px] rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090F1E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" /> : <Moon className="w-4 h-4 text-indigo-600" aria-hidden="true" />}
          </button>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] min-w-[44px] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090F1E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090F1E] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Menu className="w-4 h-4" aria-hidden="true" />}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 py-3 space-y-3"
        >
          <div className="space-y-1">
            <div className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400">Core Workflow</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {CORE_STEPS.map(step => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleSelectTab(step.id)}
                  className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-left transition-colors ${
                    activeTab === step.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {step.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400">More Tools</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {MORE_TOOLS.map(tool => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleSelectTab(tool.id)}
                  className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm text-left transition-colors ${
                    activeTab === tool.id
                      ? 'bg-indigo-600 text-white font-medium'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {tool.label}
                </button>
              ))}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};
