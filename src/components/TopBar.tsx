import React, { useState } from 'react';
import { Bell, ChevronDown, Menu, Search, Trophy, Bookmark } from 'lucide-react';
import { AppView, UserProgress } from '../types/nsmq';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onOpenMobileMenu: () => void;
  progress: UserProgress;
  onNavigate: (view: AppView) => void;
  onStartChallenge: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenMobileMenu,
  progress,
  onNavigate,
  onStartChallenge,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);

  const initials = progress.profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
  };

  return (
    <header className="sticky top-0 z-30 h-16 px-4 lg:px-8 flex items-center justify-between gap-4 bg-[#071130]/95 backdrop-blur-md border-b border-blue-500/20">
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        <form onSubmit={handleSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search past questions, topics, schools..."
            className="w-full h-10 pl-10 pr-4 rounded-full bg-[#0C1A42] border border-blue-400/25 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/30 transition-colors"
          />
        </form>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        {/* Notifications Popover Trigger */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Training notifications"
            className="relative p-2 rounded-full text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
              {Math.max(1, progress.bookmarkedIds.length)}
            </span>
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#0B173B] border border-blue-400/30 shadow-2xl p-4 z-50">
              <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-blue-500/20">
                <span className="text-sm font-semibold text-white">Study Alerts</span>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Close
                </button>
              </div>
              <div className="space-y-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    onStartChallenge();
                  }}
                  className="w-full text-left p-2.5 rounded-lg bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/25 flex items-start gap-2.5 transition-colors"
                >
                  <Trophy className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-white">NSMQ Grand Challenge Ready</div>
                    <div className="text-slate-300 mt-0.5">
                      Full multi-round paper simulation open now.
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    onNavigate('contests');
                  }}
                  className="w-full text-left p-2.5 rounded-lg bg-white/5 hover:bg-white/10 flex items-start gap-2.5 transition-colors"
                >
                  <Bookmark className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-white">
                      {progress.bookmarkedIds.length} Saved Past Questions
                    </div>
                    <div className="text-slate-300 mt-0.5">
                      Review your bookmarked problems in Past Questions.
                    </div>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Button */}
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full hover:bg-white/10 transition-colors"
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-blue-600 flex items-center justify-center text-xs font-bold text-slate-950 shrink-0">
            {initials || 'TC'}
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-sm font-semibold text-white leading-tight whitespace-nowrap">
              {progress.profile.name}
            </div>
            <div className="text-[11px] text-slate-400 leading-tight whitespace-nowrap">
              {progress.profile.roleLabel}
            </div>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
        </button>
      </div>
    </header>
  );
};
