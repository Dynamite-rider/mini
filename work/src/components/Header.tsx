import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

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
  { id: 'resume', label: 'Resume Check' },
  { id: 'build', label: 'Build Plan' },
  { id: 'verify', label: 'Verify Code' },
  { id: 'records', label: 'Saved Records' }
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
    <header className="sticky top-0 z-50 bg-[#F4F1EA]/85 dark:bg-[#0C0C0B]/80 backdrop-blur-xl border-b border-[#E2DED5] dark:border-[#272724] px-4 lg:px-8 transition-colors">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 min-h-[64px] py-1.5">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleSelectTab('resume')}
          className="inline-flex items-center gap-2.5 min-h-[44px] px-1 text-[#0C0C0B] dark:text-[#F4F1EA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#FF4F17] rounded-lg"
        >
          <BrandLogo className="w-7 h-7 shrink-0" />
          <span className="font-display font-semibold tracking-tight text-lg">Vero</span>
        </button>

        {/* Linear 4-Step Workflow + More Tools Dropdown */}
        <nav aria-label="Primary 4-Step Workflow" className="hidden lg:flex items-center gap-1">
          {CORE_STEPS.map(step => {
            const isActive = activeTab === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleSelectTab(step.id)}
                className={`relative px-3.5 py-2 min-h-[44px] text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#FF4F17] rounded-md ${
                  isActive
                    ? 'text-[#0C0C0B] dark:text-[#F4F1EA]'
                    : 'text-[#57554E] hover:text-[#0C0C0B] dark:text-[#A19E95] dark:hover:text-[#F4F1EA]'
                }`}
              >
                <span>{step.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-3.5 right-3.5 bottom-0.5 h-[2px] rounded-full bg-[#FF4F17]"
                  />
                )}
              </button>
            );
          })}

          <div className="relative" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => setMoreMenuOpen(prev => !prev)}
              aria-expanded={moreMenuOpen}
              aria-haspopup="menu"
              className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-md text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#FF4F17] ${
                isMoreToolActive
                  ? 'text-[#0C0C0B] dark:text-[#F4F1EA]'
                  : 'text-[#57554E] hover:text-[#0C0C0B] dark:text-[#A19E95] dark:hover:text-[#F4F1EA]'
              }`}
            >
              <span>More Tools</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${moreMenuOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
              {isMoreToolActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-3.5 right-3.5 bottom-0.5 h-[2px] rounded-full bg-[#FF4F17]"
                />
              )}
            </button>

            {moreMenuOpen && (
              <div
                role="menu"
                aria-label="Additional Practice and Simulation Tools"
                className="absolute right-0 mt-2 w-64 rounded-xl bg-white/95 dark:bg-[#151513]/95 backdrop-blur-xl border border-[#E2DED5] dark:border-[#272724] dark:border-t-white/10 p-1.5 z-50"
              >
                {MORE_TOOLS.map(tool => {
                  const active = activeTab === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelectTab(tool.id)}
                      className={`w-full text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors flex items-center justify-between ${
                        active
                          ? 'bg-[#0C0C0B] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] font-medium'
                          : 'text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA] hover:bg-[#F4F1EA] dark:hover:bg-[#1C1C19]'
                      }`}
                    >
                      <span>{tool.label}</span>
                      {active && <span className="w-1.5 h-1.5 rounded-full bg-[#FF4F17]" aria-hidden="true" />}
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
            <div className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 min-h-[44px] rounded-lg bg-white dark:bg-[#151513] border border-[#E2DED5] dark:border-[#272724] text-sm font-medium text-[#0C0C0B] dark:text-[#F4F1EA]">
              <span className="w-6 h-6 rounded-full bg-[#0C0C0B] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] text-xs font-mono font-semibold inline-flex items-center justify-center">
                {userAvatar || userName.slice(0, 2).toUpperCase()}
              </span>
              <span className="max-w-[120px] truncate">{userName}</span>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] min-w-[44px] rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-white dark:bg-[#151513] text-[#0C0C0B] dark:text-[#F4F1EA] hover:bg-[#ECE8DF] dark:hover:bg-[#1C1C19] dark:hover:border-[#3D3C37] text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
          >
            {isDark ? <Sun className="w-4 h-4 text-[#FF4F17]" aria-hidden="true" /> : <Moon className="w-4 h-4 text-[#0C0C0B]" aria-hidden="true" />}
          </button>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] min-w-[44px] rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-white dark:bg-[#151513] text-[#57554E] dark:text-[#A19E95] hover:text-[#0C0C0B] dark:hover:text-[#F4F1EA] hover:bg-[#ECE8DF] dark:hover:bg-[#1C1C19] dark:hover:border-[#3D3C37] text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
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
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg border border-[#E2DED5] dark:border-[#272724] bg-white dark:bg-[#151513] text-[#0C0C0B] dark:text-[#F4F1EA] hover:bg-[#ECE8DF] dark:hover:bg-[#1C1C19] text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#FF4F17]"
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
          className="lg:hidden border-t border-[#E2DED5] dark:border-[#272724] py-3 space-y-3"
        >
          <div className="space-y-1">
            <div className="px-3 text-[11px] font-mono uppercase tracking-[0.14em] text-[#78756C] dark:text-[#6E6B63]">
              Core Workflow
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {CORE_STEPS.map(step => {
                const active = activeTab === step.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => handleSelectTab(step.id)}
                    className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-left transition-colors flex items-center justify-between ${
                      active
                        ? 'bg-[#0C0C0B] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#0C0C0B]'
                        : 'text-[#57554E] hover:text-[#0C0C0B] hover:bg-white dark:text-[#A19E95] dark:hover:text-[#F4F1EA] dark:hover:bg-[#151513]'
                    }`}
                  >
                    <span>{step.label}</span>
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-[#FF4F17]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1 pt-2 border-t border-[#E2DED5] dark:border-[#272724]">
            <div className="px-3 text-[11px] font-mono uppercase tracking-[0.14em] text-[#78756C] dark:text-[#6E6B63]">
              More Tools
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {MORE_TOOLS.map(tool => {
                const active = activeTab === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => handleSelectTab(tool.id)}
                    className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm text-left transition-colors flex items-center justify-between ${
                      active
                        ? 'bg-[#0C0C0B] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#0C0C0B] font-medium'
                        : 'text-[#57554E] hover:text-[#0C0C0B] hover:bg-white dark:text-[#A19E95] dark:hover:text-[#F4F1EA] dark:hover:bg-[#151513]'
                    }`}
                  >
                    <span>{tool.label}</span>
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-[#FF4F17]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};
