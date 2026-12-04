import {
  Compass,
  Film,
  Home,
  Info,
  LogIn,
  PlusSquare,
  Sparkles,
  Trophy,
  User,
} from 'lucide-react';
import type { CreatorProfile, NavTab } from '../types/previs';

interface SidebarNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  liveTournamentCount: number;
  currentUser: CreatorProfile;
  signedIn: boolean;
  onOpenAuth: (mode: 'signin' | 'register') => void;
  onOpenAbout: () => void;
}

export function SidebarNav({
  activeTab,
  onSelectTab,
  liveTournamentCount,
  currentUser,
  signedIn,
  onOpenAuth,
  onOpenAbout,
}: SidebarNavProps) {
  const navItems: {
    id: NavTab;
    label: string;
    icon: typeof Home;
    badge?: string;
    accent?: boolean;
  }[] = [
    { id: 'feed', label: 'Feed', icon: Home },
    {
      id: 'tournaments',
      label: 'Tournaments',
      icon: Trophy,
      badge: `${liveTournamentCount} LIVE`,
    },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'studio', label: 'Greenlight Studio', icon: PlusSquare, accent: true },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <>
      {/* Desktop Left Navigation Rail (Instagram Web Layout + PreVis.ai Dark Slate Aesthetic) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-800/80 lg:bg-slate-950/95 lg:backdrop-blur">
        <div className="flex h-16 items-center gap-2.5 px-6">
          <button
            type="button"
            onClick={() => onSelectTab('feed')}
            className="group flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 transition group-hover:border-indigo-400/60 group-hover:bg-indigo-500/20">
              <Film className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-slate-100">
                PreVis<span className="previs-gradient-text">.ai</span>
              </span>
              <span className="block text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                Social Studio
              </span>
            </div>
          </button>
        </div>

        <nav className="mt-4 flex flex-1 flex-col gap-1.5 px-3" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                  isActive
                    ? 'border border-indigo-500/40 bg-indigo-500/15 text-white shadow-[0_0_16px_rgba(79,70,229,0.18)]'
                    : item.accent
                      ? 'border border-indigo-500/30 bg-indigo-600/15 text-indigo-200 hover:border-indigo-400/50 hover:bg-indigo-600/25 hover:text-white'
                      : 'border border-transparent text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-5 w-5 transition ${
                      isActive
                        ? 'text-indigo-400'
                        : item.accent
                          ? 'text-pink-400'
                          : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span className="rounded-full border border-pink-500/40 bg-pink-500/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-pink-300">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}

          {/* Quick Studio Promo Pill */}
          <div className="mt-5 rounded-2xl border border-indigo-500/25 bg-indigo-500/5 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
              <Sparkles className="h-4 w-4 text-purple-400" />
              5-Agent Pipeline Ready
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Turn a rough movie premise into a storyboard pitch &amp; enter live community voting.
            </p>
            <button
              type="button"
              onClick={() => onSelectTab('studio')}
              className="previs-cta-glow mt-3 w-full rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500"
            >
              Greenlight a Pitch
            </button>
          </div>
        </nav>

        {/* Bottom Utility Actions (Matching previstt.com header controls) */}
        <div className="border-t border-slate-800/80 p-3">
          <div className="mb-2 flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenAbout}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
            >
              <Info className="h-3.5 w-3.5 text-indigo-400" />
              About
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth(signedIn ? 'signin' : 'register')}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-2.5 py-2 text-xs font-semibold text-indigo-200 transition hover:border-indigo-400 hover:bg-indigo-500/20"
            >
              <LogIn className="h-3.5 w-3.5 text-indigo-300" />
              {signedIn ? 'Account' : 'Sign in'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelectTab('profile')}
            className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition hover:bg-slate-900"
          >
            {currentUser.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="h-9 w-9 shrink-0 rounded-full border border-indigo-400/50 object-cover"
              />
            ) : (
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr ${currentUser.avatarGradient} text-xs font-extrabold text-white`}
              >
                {currentUser.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-slate-100">@{currentUser.handle}</p>
              <p className="truncate text-[11px] text-slate-400">
                {currentUser.animationCredits} teaser credits
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Top Sticky Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-800/80 bg-slate-950/90 px-4 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => onSelectTab('feed')}
          className="flex items-center gap-2"
        >
          <Film className="h-5 w-5 text-indigo-400" />
          <span className="text-base font-extrabold tracking-tight text-slate-100">
            PreVis<span className="previs-gradient-text">.ai</span>
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectTab('tournaments')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-pink-500/35 bg-pink-500/10 px-2.5 py-1.5 text-xs font-bold text-pink-300"
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>{liveTournamentCount} Live</span>
          </button>
          <button
            type="button"
            onClick={onOpenAbout}
            aria-label="About PreVis.ai"
            className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:text-white"
          >
            <Info className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
          >
            {signedIn ? `@${currentUser.handle.slice(0, 7)}` : 'Sign in'}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Instagram-style Tab Bar (safe-area ready for iOS/Android & PWA) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex min-h-16 items-center justify-around border-t border-slate-800/90 bg-slate-950/95 px-2 pt-1 pb-[calc(env(safe-area-inset-bottom,0px)+0.25rem)] backdrop-blur-md lg:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-semibold transition ${
                isActive ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`h-5 w-5 ${item.accent && !isActive ? 'text-pink-400' : ''}`} />
              <span>{item.id === 'studio' ? 'Studio' : item.label}</span>
              {item.id === 'tournaments' ? (
                <span className="absolute top-1 right-2 h-2 w-2 rounded-full bg-pink-400" />
              ) : null}
            </button>
          );
        })}
      </nav>
    </>
  );
}
