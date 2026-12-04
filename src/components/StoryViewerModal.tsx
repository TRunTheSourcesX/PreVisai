import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Heart,
  Pause,
  Play,
  Sparkles,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import type { PitchPost, Tournament } from '../types/previs';
import { ModalDialog } from './ModalDialog';

interface StoryViewerModalProps {
  pitch: PitchPost | null;
  tournament?: Tournament;
  isLiked: boolean;
  isVoted: boolean;
  onClose: () => void;
  onToggleLike: (pitchId: string) => void;
  onToggleVote: (pitchId: string) => void;
  onOpenFullDeck: (pitch: PitchPost) => void;
  onNextStory: () => void;
  onPrevStory: () => void;
}

export function StoryViewerModal({
  pitch,
  tournament,
  isLiked,
  isVoted,
  onClose,
  onToggleLike,
  onToggleVote,
  onOpenFullDeck,
  onNextStory,
  onPrevStory,
}: StoryViewerModalProps) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setFrameIndex(0);
    setPaused(false);
  }, [pitch?.id]);

  useEffect(() => {
    if (!pitch || paused) return;
    const id = window.setTimeout(() => {
      if (frameIndex < pitch.frames.length - 1) {
        setFrameIndex((i) => i + 1);
      } else {
        onNextStory();
      }
    }, 4500);
    return () => window.clearTimeout(id);
  }, [pitch, frameIndex, paused, onNextStory]);

  const frame = pitch?.frames[frameIndex] ?? pitch?.frames[0];

  return (
    <ModalDialog
      open={Boolean(pitch)}
      onClose={onClose}
      ariaLabel={pitch ? `${pitch.title} teaser reel` : 'Teaser reel viewer'}
      panelClassName="w-full max-w-[440px] px-3"
    >
      {pitch && frame ? (
        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
          {/* Progress segments */}
          <div className="absolute inset-x-3 top-3 z-20 flex gap-1.5">
            {pitch.frames.map((f, idx) => (
              <div
                key={f.id}
                className="h-1 flex-1 overflow-hidden rounded-full bg-slate-700/70"
              >
                {idx < frameIndex ? (
                  <div className="h-full w-full bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400" />
                ) : idx === frameIndex ? (
                  <div
                    key={`${pitch.id}-${frameIndex}`}
                    className={`animate-story-progress h-full w-full bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 ${
                      paused ? 'previs-ken-burns-paused' : ''
                    }`}
                  />
                ) : null}
              </div>
            ))}
          </div>

          {/* Story Header */}
          <div className="absolute inset-x-0 top-6 z-20 flex items-center justify-between px-4">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr ${pitch.creatorAvatarGradient} text-xs font-extrabold text-white ring-2 ring-slate-950`}
              >
                {pitch.creatorName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white drop-shadow">
                    @{pitch.creatorHandle}
                  </span>
                  <span className="text-[11px] text-slate-300">{pitch.createdAtLabel}</span>
                </div>
                {tournament ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-300">
                    <Trophy className="h-3 w-3 text-amber-400" />
                    {tournament.shortTitle}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume teaser' : 'Pause teaser'}
                className="rounded-full bg-slate-950/70 p-1.5 text-slate-200 backdrop-blur hover:bg-slate-900"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close teaser story"
                className="rounded-full bg-slate-950/70 p-1.5 text-slate-200 backdrop-blur hover:bg-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Main Cinematic Story Frame with Ken Burns Slow-Drift */}
          <div className="relative aspect-[9/14] w-full overflow-hidden bg-slate-950">
            <div
              key={`${pitch.id}-kb-${frameIndex}`}
              className={`h-full w-full previs-ken-burns-${frameIndex % 3} ${
                paused ? 'previs-ken-burns-paused' : ''
              }`}
            >
              <img
                src={frame.imageUrl}
                alt={`${pitch.title} — ${frame.shotLabel}`}
                className={`h-full w-full object-cover ${frame.focalClass ?? 'object-center scale-100'}`}
              />
            </div>
            <div className="previs-film-grain" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/75 via-transparent to-slate-950/95" />

            {/* Left / Right tap zones */}
            <button
              type="button"
              onClick={() => (frameIndex > 0 ? setFrameIndex((i) => i - 1) : onPrevStory())}
              aria-label="Previous frame"
              className="absolute inset-y-20 left-0 z-10 flex w-1/3 items-center justify-start pl-2 text-white/0 transition hover:text-white/80"
            >
              <ChevronLeft className="h-7 w-7 drop-shadow" />
            </button>
            <button
              type="button"
              onClick={() =>
                frameIndex < pitch.frames.length - 1 ? setFrameIndex((i) => i + 1) : onNextStory()
              }
              aria-label="Next frame"
              className="absolute inset-y-20 right-0 z-10 flex w-1/3 items-center justify-end pr-2 text-white/0 transition hover:text-white/80"
            >
              <ChevronRight className="h-7 w-7 drop-shadow" />
            </button>

            {/* Bottom Teaser Overlay */}
            <div className="absolute inset-x-0 bottom-0 z-20 p-4">
              <div className="mb-2 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-amber-300">
                  <Volume2 className="h-3 w-3" />
                  TEASER AGENT VO
                </span>
                <span className="rounded-md border border-slate-700/80 bg-slate-950/80 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                  {frame.cameraSpec}
                </span>
              </div>

              <h2 className="text-xl font-extrabold tracking-tight text-white">{pitch.title}</h2>
              <p
                key={`${pitch.id}-svo-${frameIndex}`}
                className="previs-vo-enter mt-1.5 rounded-xl border border-slate-800/90 bg-slate-950/75 px-3 py-2 text-sm font-medium italic text-slate-100 backdrop-blur"
              >
                {frame.voiceoverLine}
              </p>

              {/* Quick Actions */}
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleVote(pitch.id)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                    isVoted
                      ? 'previs-vote-glow border border-purple-400/60 bg-gradient-to-r from-indigo-600 to-purple-600 text-white'
                      : 'border border-indigo-500/40 bg-indigo-600/20 text-indigo-200 hover:bg-indigo-600/35'
                  }`}
                >
                  <Trophy className="h-4 w-4 text-amber-300" />
                  {isVoted ? `Voted (${pitch.votes})` : `Vote Pitch (${pitch.votes})`}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleLike(pitch.id)}
                  aria-label="Like pitch"
                  className={`rounded-xl border p-2.5 transition ${
                    isLiked
                      ? 'border-pink-500/50 bg-pink-500/20 text-pink-400'
                      : 'border-slate-700 bg-slate-900/90 text-slate-300 hover:text-white'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isLiked ? 'fill-pink-400' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFullDeck(pitch);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-indigo-400 hover:text-white"
                >
                  <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                  Deck
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-800/80 bg-slate-950 px-4 py-2 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Film className="h-3.5 w-3.5 text-indigo-400" />
              {frame.shotLabel}
            </span>
            <span>
              Frame {frameIndex + 1} / {pitch.frames.length}
            </span>
          </div>
        </div>
      ) : null}
    </ModalDialog>
  );
}
