import { Plus, Trophy } from 'lucide-react';
import type { PitchPost, Tournament } from '../types/previs';

interface StoriesBarProps {
  pitches: PitchPost[];
  tournaments: Tournament[];
  viewedStoryIds: string[];
  onOpenStory: (pitchId: string) => void;
  onOpenStudio: () => void;
}

export function StoriesBar({
  pitches,
  tournaments,
  viewedStoryIds,
  onOpenStory,
  onOpenStudio,
}: StoriesBarProps) {
  const tournamentById = new Map(tournaments.map((t) => [t.id, t]));

  return (
    <section
      aria-label="Premiere teaser stories"
      className="no-scrollbar flex items-center gap-3.5 overflow-x-auto rounded-2xl border border-slate-800/80 bg-slate-900/70 px-4 py-3.5"
    >
      {/* Create Story / Pitch shortcut */}
      <button
        type="button"
        onClick={onOpenStudio}
        className="group flex shrink-0 flex-col items-center gap-1.5 focus:outline-none"
      >
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-indigo-400/60 bg-indigo-500/10 transition group-hover:border-pink-400 group-hover:bg-indigo-500/20">
          <Plus className="h-6 w-6 text-indigo-300 transition group-hover:scale-110 group-hover:text-white" />
        </div>
        <span className="max-w-[70px] truncate text-[11px] font-semibold text-indigo-300">
          New Pitch
        </span>
      </button>

      {pitches.slice(0, 9).map((pitch) => {
        const isViewed = viewedStoryIds.includes(pitch.id);
        const tournament = pitch.tournamentId ? tournamentById.get(pitch.tournamentId) : undefined;
        return (
          <button
            key={pitch.id}
            type="button"
            onClick={() => onOpenStory(pitch.id)}
            className="group flex shrink-0 flex-col items-center gap-1.5 focus:outline-none"
          >
            <div
              className={`relative rounded-full p-[2.5px] transition group-hover:scale-105 ${
                isViewed ? 'bg-slate-700' : 'previs-story-ring'
              }`}
            >
              <div className="h-[58px] w-[58px] overflow-hidden rounded-full border-2 border-slate-950 bg-slate-900">
                <img
                  src={pitch.frames[0]?.imageUrl}
                  alt={`${pitch.title} teaser story`}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                  loading="lazy"
                />
              </div>
              {tournament ? (
                <span
                  title={tournament.shortTitle}
                  className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-slate-950 bg-indigo-600 text-white"
                >
                  <Trophy className="h-2.5 w-2.5" />
                </span>
              ) : null}
            </div>
            <span className="max-w-[72px] truncate text-[11px] font-medium text-slate-300 group-hover:text-white">
              {pitch.creatorHandle}
            </span>
          </button>
        );
      })}
    </section>
  );
}
