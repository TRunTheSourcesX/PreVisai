import { useMemo, useState } from 'react';
import { Compass, Film, Heart, Search, Trophy } from 'lucide-react';
import type { PitchPost, Tournament } from '../types/previs';

interface ExploreViewProps {
  pitches: PitchPost[];
  tournaments: Tournament[];
  votedPitchIds: string[];
  onOpenDeck: (pitch: PitchPost) => void;
  onToggleVote: (pitchId: string) => void;
}

export function ExploreView({
  pitches,
  tournaments,
  votedPitchIds,
  onOpenDeck,
  onToggleVote,
}: ExploreViewProps) {
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');

  const genres = useMemo(() => {
    const unique = Array.from(new Set(pitches.map((p) => p.genre)));
    return ['All', ...unique];
  }, [pitches]);

  const tournamentById = useMemo(
    () => new Map(tournaments.map((t) => [t.id, t])),
    [tournaments]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pitches.filter((p) => {
      if (selectedGenre !== 'All' && p.genre !== selectedGenre) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.logline.toLowerCase().includes(q) ||
        p.creatorHandle.toLowerCase().includes(q) ||
        p.genre.toLowerCase().includes(q)
      );
    });
  }, [pitches, search, selectedGenre]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-indigo-400 uppercase">
            <Compass className="h-4 w-4" />
            Discover Storyboards
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Explore Cinematic Pitches
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search titles, lenses, @creators..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2 pr-3 pl-9 text-xs text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none"
          />
        </div>
      </div>

      {/* Genre Chips */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {genres.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setSelectedGenre(g)}
            className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              selectedGenre === g
                ? 'border-indigo-400/70 bg-indigo-500/20 text-indigo-200'
                : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Instagram-style 3-Column Visual Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5">
        {filtered.map((pitch, idx) => {
          const tournament = pitch.tournamentId
            ? tournamentById.get(pitch.tournamentId)
            : undefined;
          const isVoted = votedPitchIds.includes(pitch.id);

          return (
            <div
              key={pitch.id}
              style={{ '--stagger': idx } as React.CSSProperties}
              className="previs-card-enter group relative aspect-square overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition duration-300 hover:-translate-y-0.5 hover:border-indigo-500/45 hover:shadow-[0_12px_28px_rgba(2,6,23,0.65)]"
            >
              <button
                type="button"
                onClick={() => onOpenDeck(pitch)}
                className="block h-full w-full text-left focus:outline-none"
              >
                <img
                  src={pitch.frames[0]?.imageUrl}
                  alt={pitch.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/15 to-transparent opacity-85 transition group-hover:opacity-100" />
              </button>

              {/* Top badges */}
              <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between">
                {tournament ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-indigo-400/40 bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-bold text-indigo-200 backdrop-blur">
                    <Trophy className="h-2.5 w-2.5 text-amber-400" />
                    {tournament.shortTitle}
                  </span>
                ) : (
                  <span />
                )}
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-950/75 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300 backdrop-blur">
                  <Film className="h-2.5 w-2.5 text-indigo-400" />
                  {pitch.frames.length}
                </span>
              </div>

              {/* Bottom caption + quick stats */}
              <div className="absolute inset-x-2.5 bottom-2.5 flex items-end justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenDeck(pitch)}
                  className="min-w-0 text-left"
                >
                  <p className="truncate text-xs font-extrabold text-white sm:text-sm">
                    {pitch.title}
                  </p>
                  <p className="truncate text-[11px] text-slate-300">@{pitch.creatorHandle}</p>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="hidden items-center gap-1 text-[11px] font-semibold text-slate-200 sm:inline-flex">
                    <Heart className="h-3 w-3 text-pink-400" />
                    {pitch.likes}
                  </span>
                  {tournament ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleVote(pitch.id);
                      }}
                      title="Vote in tournament"
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                        isVoted
                          ? 'bg-purple-600 text-white'
                          : 'border border-indigo-400/40 bg-slate-950/80 text-indigo-200 hover:bg-indigo-600 hover:text-white'
                      }`}
                    >
                      <Trophy className="h-3 w-3 text-amber-300" />
                      {pitch.votes}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
