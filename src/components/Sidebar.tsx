import React from 'react';
import {
  BarChart3,
  BookOpen,
  Crown,
  FolderKanban,
  Home,
  Lightbulb,
  MessageSquare,
  Settings,
  ShieldCheck,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';
import { AppView } from '../types/nsmq';

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: AppView; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'contests', label: 'Past Contests', icon: Trophy },
  { id: 'practice', label: 'Practice Zone', icon: BookOpen },
  { id: 'riddles', label: 'Riddle Arena', icon: Lightbulb },
  { id: 'resources', label: 'Study Lab', icon: FolderKanban },
  { id: 'forum', label: 'Discussion Forum', icon: MessageSquare },
  { id: 'leaderboard', label: 'Leaderboard', icon: BarChart3 },
  { id: 'results', label: 'My Results', icon: TrendingUp },
  { id: 'admin', label: 'Admin Archive', icon: ShieldCheck },
  { id: 'profile', label: 'Profile & Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleNav = (id: AppView) => {
    onSelectView(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col justify-between bg-gradient-to-b from-[#060E2A] via-[#071338] to-[#040A1E] border-r border-blue-500/20 text-slate-200 transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 overflow-y-auto">
          {/* Mobile close button */}
          <div className="flex justify-end lg:hidden mb-2">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Brand Emblem matching CTK NSMQ GENIUS */}
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="w-full flex flex-col items-center text-center pb-5 mb-5 border-b border-blue-500/20 focus-visible:outline-2 focus-visible:outline-blue-400 rounded-lg"
          >
            <div className="relative w-16 h-16 flex items-center justify-center mb-2">
              <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
                <ellipse
                  cx="40"
                  cy="40"
                  rx="32"
                  ry="13"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.2"
                  transform="rotate(-30 40 40)"
                />
                <ellipse
                  cx="40"
                  cy="40"
                  rx="32"
                  ry="13"
                  fill="none"
                  stroke="#60A5FA"
                  strokeWidth="2.2"
                  transform="rotate(30 40 40)"
                />
                <ellipse
                  cx="40"
                  cy="40"
                  rx="13"
                  ry="32"
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="2"
                />
                <circle cx="40" cy="40" r="14" fill="#0B1B48" stroke="#FBBF24" strokeWidth="1.5" />
                <path
                  d="M33 34h14v4c0 4-3 7-7 7s-7-3-7-7v-4zm5 11h4v4h3v2H35v-2h3v-4z"
                  fill="#FBBF24"
                />
              </svg>
            </div>
            <div className="font-display font-bold text-lg tracking-tight text-white leading-tight">
              CTK NSMQ
              <span className="block text-amber-400">GENIUS</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 leading-snug max-w-[180px]">
              Think Fast. Compete Smart. Become a Champion.
            </p>
          </button>

          {/* Navigation Items */}
          <nav className="space-y-1" aria-label="Primary Sidebar Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-900/50'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-blue-300'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Attribution Card */}
        <div className="p-4 border-t border-blue-500/20">
          <div className="flex items-center gap-3 px-3.5 py-3 rounded-xl bg-[#0A1842] border border-blue-500/25">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center shrink-0">
              <Crown className="w-4 h-4 text-amber-400" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-slate-400 leading-tight">Powered by</div>
              <div className="text-xs font-semibold text-sky-300 tracking-wide truncate">
                CTK WEBDEV
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
