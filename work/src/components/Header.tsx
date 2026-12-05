import React, { useState } from 'react';
import { Compass, LogOut, Menu, Moon, Sun, X } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  userName?: string;
  userAvatar?: string;
  onSignOut?: () => void;
}

const NAV_ITEMS = [
  { id: 'engine', label: 'Vector & Resume Audit' },
  { id: 'roadmap', label: 'Remediation Roadmap' },
  { id: 'ast', label: 'AST Verifier' },
  { id: 'node1', label: '1. TPO Stealth' },
  { id: 'node2', label: '2. Skills Passport' },
  { id: 'node3', label: '3. Scam Auditor' },
  { id: 'node4', label: '4. Mutator' },
  { id: 'node5', label: '5. Limbo State' },
  { id: 'interview', label: 'Voice Sandbox' },
  { id: 'db', label: 'Database Inspector (SQLite)' }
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

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-[#020617]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 min-h-[56px] py-1">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelectTab('engine')}
          className="inline-flex items-center gap-2 min-h-[44px] px-1 text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600 rounded"
        >
          <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white inline-flex items-center justify-center">
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <span>SkillBridge</span>
        </button>

        {/* Zone 2: Desktop Navigation */}
        <nav
          aria-label="Primary Workspace Modules"
          className="hidden lg:flex items-center gap-1 overflow-x-auto scrollbar-none py-1"
        >
          {NAV_ITEMS.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`px-3 py-2 min-h-[44px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/60'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: User Session, Theme Toggle & Mobile Menu Button */}
        <div className="flex items-center gap-2 shrink-0">
          {userName && (
            <div className="hidden md:inline-flex items-center gap-2 px-2.5 py-1.5 min-h-[44px] rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200">
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold inline-flex items-center justify-center">
                {userAvatar || userName.slice(0, 2).toUpperCase()}
              </span>
              <span className="max-w-[110px] truncate">{userName}</span>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] min-w-[44px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" /> : <Moon className="w-4 h-4 text-indigo-600" aria-hidden="true" />}
            <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
          </button>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out to Landing Page"
              aria-label="Sign out to Landing Page"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] min-w-[44px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:hover:bg-rose-950/50 dark:hover:text-rose-300 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close module navigation' : 'Open module navigation'}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Menu className="w-4 h-4" aria-hidden="true" />}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Mobile Reflow Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Workspace Modules"
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5"
        >
          {NAV_ITEMS.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`px-3 py-2.5 min-h-[44px] rounded-lg text-xs font-medium text-left transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
