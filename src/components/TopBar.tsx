import { Menu, MessageSquarePlus } from 'lucide-react';
import type { NavSection } from '../types/zeno';

interface TopBarProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onStartChat: () => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'Overview',
  subject: 'Subject Knowledge',
  coding: 'Coding Knowledge',
  chat: 'Personal Chat',
  guidance: 'Academic Guidance',
  history: 'Learning History',
};

export function TopBar({ activeSection, onOpenMobileMenu, onStartChat }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs dark:border-slate-800 dark:bg-[#0B1020]/95 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 min-w-0">
          <span className="hidden sm:inline whitespace-nowrap shrink-0">AURA AI</span>
          <span className="hidden sm:inline" aria-hidden="true">
            /
          </span>
          <h1 className="font-display truncate text-base font-semibold text-slate-900 dark:text-white">
            {SECTION_TITLES[activeSection]}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {activeSection !== 'chat' && (
          <button
            type="button"
            onClick={onStartChat}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 dark:bg-violet-600 dark:hover:bg-violet-500 whitespace-nowrap shrink-0"
          >
            <MessageSquarePlus className="h-4 w-4" />
            <span>Ask AURA</span>
          </button>
        )}
      </div>
    </header>
  );
}
