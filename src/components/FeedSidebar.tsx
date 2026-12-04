import { ArrowRight, Clapperboard, Flame, Globe, Sparkles } from 'lucide-react';
import { REGIONS } from '../data/seedData';
import type { CreatorProfile, PitchPost, RegionFilter, Tournament } from '../types/previs';
import { CountdownTimer } from './CountdownTimer';

interface FeedSidebarProps {
  featuredTournament: Tournament;
  pitches: PitchPost[];
  creators: CreatorProfile[];
  followedHandles: string[];
  currentHandle: string;
  onToggleFollow: (handle: string) => void;
  onOpenRegionalShorts: (region: RegionFilter) => void;
  onOpenDeck: (pitch: PitchPost) => void;
  onOpenCreator: (handle: string) => void;
  onOpenAbout: () => void;
}

export function FeedSidebar({
  featuredTournament,
  pitches,
  creators,
  followedHandles,
  currentHandle,
  onToggleFollow,
  onOpenRegionalShorts,
  onOpenDeck,
  onOpenCreator,
  onOpenAbout,
}: FeedSidebarProps) {
  const topContestPitches = pitches
    .filter((p) => p.region === featuredTournament.region)
    .sort((a, b) => b.votes - a.votes)
    .slice(0, 3);

  const suggestedDirectors = creators
    .filter((c) => c.handle !== currentHandle)
    .slice(0, 4);

  return (
    <aside className="hidden xl:block xl:w-80 xl:shrink-0">
      <div className="sticky top-6 space-y-4">
        {/* Live Regional Tournament Spotlight Widget */}
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
          <div className="border-b border-slate-800/80 bg-gradient-to-r from-indigo-500/15 via-purple-500/10 to-pink-500/10 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-pink-300 uppercase">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-pink-400" />
                Your Region Live
              </span>
              <CountdownTimer endsAtIso={featuredTournament.endsAtIso} compact />
            </div>
            <h2 className="mt-2 text-sm font-extrabold text-white">
              {featuredTournament.title}
            </h2>
            {/* Quick Region Jump Chips */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {REGIONS.map((r) => (
                <button
                  key={r.code}
                  type="button"
                  onClick={() => onOpenRegionalShorts(r.code)}
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-bold transition hover:brightness-125 ${r.badgeClass}`}
                >
                  {r.code}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onOpenRegionalShorts('ALL')}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-bold text-slate-300 hover:border-indigo-400 hover:text-white"
              >
                <Globe className="h-2.5 w-2.5 text-indigo-400" />
                ALL
              </button>
            </div>
          </div>

          <div className="space-y-2.5 p-4">
            <div className="flex items-center justify-between text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                {featuredTournament.region} Top 3
              </span>
              <span>Votes</span>
            </div>

            {topContestPitches.map((pitch, idx) => (
              <button
                key={pitch.id}
                type="button"
                onClick={() => onOpenDeck(pitch)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-slate-800/80 bg-slate-950/75 p-2 text-left transition hover:border-indigo-500/40"
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold ${
                    idx === 0
                      ? 'bg-amber-500/20 text-amber-300'
                      : idx === 1
                        ? 'bg-slate-400/20 text-slate-200'
                        : 'bg-pink-500/20 text-pink-300'
                  }`}
                >
                  #{idx + 1}
                </span>
                <img
                  src={pitch.frames[0]?.imageUrl}
                  alt={pitch.title}
                  loading="lazy"
                  className="h-9 w-12 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-100">{pitch.title}</p>
                  <p className="truncate text-[11px] text-slate-400">@{pitch.creatorHandle}</p>
                </div>
                <span className="font-mono text-xs font-bold text-indigo-300 tabular-nums">
                  {pitch.votes}
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => onOpenRegionalShorts(featuredTournament.region)}
              className="previs-cta-glow mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
            >
              <Clapperboard className="h-3.5 w-3.5 text-amber-300" />
              Watch Tournament Shorts
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* Suggested Directors */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
            Directors Around the World
          </h2>
          <div className="mt-3 space-y-3">
            {suggestedDirectors.map((creator) => {
              const following = followedHandles.includes(creator.handle);
              return (
                <div key={creator.handle} className="flex items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenCreator(creator.handle)}
                    className="flex min-w-0 items-center gap-2.5 text-left"
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr ${creator.avatarGradient} text-xs font-extrabold text-white`}
                    >
                      {creator.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-100 hover:text-indigo-300">
                        @{creator.handle}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {creator.city} · {creator.region}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFollow(creator.handle)}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      following
                        ? 'border border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200'
                        : 'border border-indigo-500/40 bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25 hover:text-white'
                    }`}
                  >
                    {following ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Signature previstt.com "Curious about the studio?" CTA Card */}
        <section className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
            <Sparkles className="h-4 w-4 text-purple-400" />
            Curious about the studio?
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Learn how PreVis.ai orchestrates 5 specialized agents from first logline to regional
            tournament Shorts.
          </p>
          <button
            type="button"
            onClick={onOpenAbout}
            className="mt-3 w-full rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-3 py-2 text-xs font-bold text-indigo-300 transition hover:border-indigo-400 hover:bg-indigo-500/20 hover:text-indigo-200"
          >
            Learn about PreVis.ai
          </button>
        </section>
      </div>
    </aside>
  );
}
