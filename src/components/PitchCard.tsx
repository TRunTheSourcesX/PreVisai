import { useEffect, useState } from 'react';
import {
  Bookmark,
  Camera,
  ChevronLeft,
  ChevronRight,
  GitFork,
  Heart,
  MessageCircle,
  Pause,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { PitchPost, Tournament } from '../types/previs';

interface PitchCardProps {
  pitch: PitchPost;
  tournament?: Tournament;
  isLcp?: boolean;
  staggerIndex?: number;
  isLiked: boolean;
  isSaved: boolean;
  isVoted: boolean;
  isFollowing: boolean;
  isOwnPost: boolean;
  onToggleLike: (pitchId: string) => void;
  onToggleSave: (pitchId: string) => void;
  onToggleVote: (pitchId: string) => void;
  onToggleFollow: (handle: string) => void;
  onAddComment: (pitchId: string, text: string) => void;
  onOpenDeck: (pitch: PitchPost) => void;
  onOpenTournament: (tournamentId: string) => void;
  onOpenCreator: (handle: string) => void;
  onRemixPitch: (pitch: PitchPost) => void;
}

export function PitchCard({
  pitch,
  tournament,
  isLcp = false,
  staggerIndex = 0,
  isLiked,
  isSaved,
  isVoted,
  isFollowing,
  isOwnPost,
  onToggleLike,
  onToggleSave,
  onToggleVote,
  onToggleFollow,
  onAddComment,
  onOpenDeck,
  onOpenTournament,
  onOpenCreator,
  onRemixPitch,
}: PitchCardProps) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [showShotHud, setShowShotHud] = useState(true);
  const [playingTeaser, setPlayingTeaser] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showCommentInput, setShowCommentInput] = useState(false);

  const activeFrame = pitch.frames[frameIndex] ?? pitch.frames[0];

  useEffect(() => {
    if (!playingTeaser) return;
    const timer = window.setInterval(() => {
      setFrameIndex((curr) => (curr + 1) % pitch.frames.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [playingTeaser, pitch.frames.length]);

  const handleDoubleTap = () => {
    if (!isLiked) {
      onToggleLike(pitch.id);
    }
    setHeartBurst(false);
    window.requestAnimationFrame(() => setHeartBurst(true));
    window.setTimeout(() => setHeartBurst(false), 780);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(pitch.id, trimmed);
    setCommentText('');
  };

  return (
    <article
      style={{ '--stagger': staggerIndex } as React.CSSProperties}
      className="previs-card-enter overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl transition duration-300 hover:border-indigo-500/35"
    >
      {/* Instagram-style Creator Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenCreator(pitch.creatorHandle)}
            className="previs-story-ring shrink-0 rounded-full p-[2px] transition hover:scale-105"
          >
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-950 bg-gradient-to-tr ${pitch.creatorAvatarGradient} text-xs font-extrabold text-white`}
            >
              {pitch.creatorName.slice(0, 2).toUpperCase()}
            </div>
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenCreator(pitch.creatorHandle)}
                className="truncate text-sm font-bold text-slate-100 hover:text-indigo-300"
              >
                @{pitch.creatorHandle}
              </button>
              <span className="rounded-md border border-slate-700/80 bg-slate-950 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                {pitch.creatorBadge}
              </span>
              <span className="text-xs text-slate-500">· {pitch.createdAtLabel}</span>
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-400">
                {pitch.genre} · {pitch.city}
              </span>
              {pitch.remixedFromTitle ? (
                <span className="inline-flex items-center gap-1 text-[11px] text-purple-300">
                  <GitFork className="h-3 w-3" />
                  Remix of {pitch.remixedFromTitle}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {tournament ? (
            <button
              type="button"
              onClick={() => onOpenTournament(tournament.id)}
              className={`hidden items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition hover:brightness-125 sm:inline-flex ${tournament.accentBadgeClass}`}
            >
              <Trophy className="h-3 w-3 text-amber-300" />
              {tournament.shortTitle}
            </button>
          ) : null}

          {!isOwnPost ? (
            <button
              type="button"
              onClick={() => onToggleFollow(pitch.creatorHandle)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                isFollowing
                  ? 'border border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-600'
                  : 'border border-indigo-500/40 bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25 hover:text-white'
              }`}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          ) : null}
        </div>
      </div>

      {/* Multi-frame Cinematic Storyboard Carousel */}
      <div
        onDoubleClick={handleDoubleTap}
        className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden bg-slate-950 select-none touch-manipulation"
      >
        {pitch.frames.map((frame, idx) => {
          const isActive = idx === frameIndex;
          const imgProps: Record<string, string> = {};
          if (isLcp && idx === 0) {
            imgProps.fetchPriority = 'high';
          } else if (idx > 0) {
            imgProps.fetchPriority = 'low';
            imgProps.loading = 'lazy';
          } else {
            imgProps.loading = 'lazy';
          }

          return (
            <div
              key={frame.id}
              className={`absolute inset-0 transition-opacity duration-600 ease-out ${
                isActive ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            >
              <div className={`h-full w-full ${playingTeaser && isActive ? `previs-ken-burns-${idx % 3}` : ''}`}>
                <img
                  src={frame.imageUrl}
                  alt={`${pitch.title} — ${frame.shotLabel}`}
                  {...imgProps}
                  className={`h-full w-full object-cover transition-transform duration-700 ${
                    frame.focalClass ?? 'object-center scale-100'
                  }`}
                />
              </div>
            </div>
          );
        })}

        {/* Subtle 35mm film-grain + cinematic letterbox vignette */}
        <div className="previs-film-grain" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/45" />

        {/* Top Bar Overlays */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="rounded-lg border border-slate-700/80 bg-slate-950/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-slate-200 backdrop-blur">
              {activeFrame.shotLabel}
            </span>
            <span className="rounded-lg border border-slate-700/80 bg-slate-950/80 px-2 py-1 font-mono text-[10px] font-semibold text-indigo-300 backdrop-blur">
              {frameIndex + 1}/{pitch.frames.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPlayingTeaser((p) => !p);
              }}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold backdrop-blur transition ${
                playingTeaser
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                  : 'border-slate-700/80 bg-slate-950/80 text-slate-200 hover:border-indigo-400 hover:text-white'
              }`}
            >
              {playingTeaser ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {playingTeaser ? 'Playing Teaser' : 'Play Teaser'}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowShotHud((s) => !s);
              }}
              aria-label="Toggle cinematographer shot metadata"
              className={`rounded-lg border p-1.5 backdrop-blur transition ${
                showShotHud
                  ? 'border-indigo-400/50 bg-indigo-500/20 text-indigo-200'
                  : 'border-slate-700/80 bg-slate-950/80 text-slate-400 hover:text-white'
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Double-tap heart pop + shockwave ring */}
        {heartBurst ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="animate-heart-ring absolute h-20 w-20 rounded-full border-2 border-pink-400/80 bg-pink-500/15" />
            <Heart className="animate-heart-pop relative h-20 w-20 fill-pink-400 text-pink-300 drop-shadow-[0_0_24px_rgba(244,114,182,0.85)]" />
          </div>
        ) : null}

        {/* Carousel Arrows */}
        {pitch.frames.length > 1 ? (
          <>
            <button
              type="button"
              aria-label="Previous storyboard frame"
              onClick={(e) => {
                e.stopPropagation();
                setPlayingTeaser(false);
                setFrameIndex((i) => (i === 0 ? pitch.frames.length - 1 : i - 1));
              }}
              className="absolute top-1/2 left-2.5 -translate-y-1/2 rounded-full border border-slate-700/80 bg-slate-950/75 p-1.5 text-slate-200 opacity-80 backdrop-blur transition hover:border-indigo-400 hover:bg-slate-900 hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next storyboard frame"
              onClick={(e) => {
                e.stopPropagation();
                setPlayingTeaser(false);
                setFrameIndex((i) => (i + 1) % pitch.frames.length);
              }}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full border border-slate-700/80 bg-slate-950/75 p-1.5 text-slate-200 opacity-80 backdrop-blur transition hover:border-indigo-400 hover:bg-slate-900 hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        ) : null}

        {/* Bottom Cinematographer HUD / Teaser VO Subtitles */}
        <div className="absolute inset-x-3 bottom-3 flex flex-col gap-2">
          {playingTeaser ? (
            <div
              key={`${pitch.id}-vo-${frameIndex}`}
              className="previs-vo-enter flex items-start gap-2 rounded-xl border border-amber-400/35 bg-slate-950/85 px-3 py-2 backdrop-blur"
            >
              <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p className="text-xs font-medium italic text-amber-100">
                {activeFrame.voiceoverLine}
              </p>
            </div>
          ) : showShotHud ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-slate-950/80 px-3 py-1.5 text-[11px] backdrop-blur">
              <span className="font-medium text-slate-200">{activeFrame.cameraSpec}</span>
              <span className="truncate text-slate-400">{activeFrame.lighting}</span>
            </div>
          ) : null}

          {/* Carousel Dots */}
          {pitch.frames.length > 1 ? (
            <div className="flex justify-center gap-1.5">
              {pitch.frames.map((f, idx) => (
                <button
                  key={f.id}
                  type="button"
                  aria-label={`View frame ${idx + 1}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPlayingTeaser(false);
                    setFrameIndex(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === frameIndex
                      ? 'w-5 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400'
                      : 'w-1.5 bg-slate-500/70 hover:bg-slate-300'
                  }`}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* Action Row (Instagram Icons + Prominent Tournament Vote Pill) */}
      <div className="px-4 pt-3 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleLike(pitch.id)}
              aria-label={isLiked ? 'Unlike pitch' : 'Like pitch'}
              className={`inline-flex items-center gap-1.5 text-sm font-semibold transition ${
                isLiked ? 'text-pink-400' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Heart className={`h-5 w-5 transition ${isLiked ? 'previs-like-pop fill-pink-400' : ''}`} />
              <span className="tabular-nums">{pitch.likes}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCommentInput((v) => !v)}
              aria-label="Comment on pitch"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-300 transition hover:text-white"
            >
              <MessageCircle className="h-5 w-5" />
              <span className="tabular-nums">{pitch.comments.length}</span>
            </button>

            <button
              type="button"
              onClick={() => onRemixPitch(pitch)}
              title="Remix this concept in the 5-agent Studio"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-300 transition hover:border-purple-400/50 hover:text-purple-200"
            >
              <GitFork className="h-3.5 w-3.5 text-purple-400" />
              Remix
            </button>
          </div>

          <div className="flex items-center gap-2">
            {tournament ? (
              <button
                type="button"
                onClick={() => onToggleVote(pitch.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  isVoted
                    ? 'previs-vote-glow border border-purple-400/70 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white'
                    : 'previs-cta-glow border border-indigo-500/40 bg-indigo-600 text-white hover:bg-indigo-500'
                }`}
              >
                <Trophy className="h-3.5 w-3.5 text-amber-300" />
                <span>{isVoted ? 'Voted' : 'Vote'}</span>
                <span className="rounded-md bg-slate-950/35 px-1.5 py-0.5 font-mono text-[11px] tabular-nums">
                  {pitch.votes}
                </span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => onToggleSave(pitch.id)}
              aria-label={isSaved ? 'Remove from saved moodboards' : 'Save pitch'}
              className={`rounded-lg p-1.5 transition ${
                isSaved ? 'text-indigo-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Bookmark className={`h-5 w-5 ${isSaved ? 'previs-bookmark-pop fill-indigo-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Pitch Title & Logline */}
        <div className="mt-3">
          <div className="flex flex-wrap items-baseline gap-2">
            <h3 className="text-base font-extrabold tracking-tight text-white">{pitch.title}</h3>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              {pitch.pitchDeck.clearance.originalityScore}% Cleared
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-slate-300">{pitch.logline}</p>
        </div>

        {/* 5-Agent Strip + Open Pitch Deck CTA */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-slate-950/80 px-3 py-2">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="text-indigo-400">Writer</span>
            <span className="text-slate-600">·</span>
            <span className="text-purple-400">Clearance</span>
            <span className="text-slate-600">·</span>
            <span className="text-pink-400">Director</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-300">{pitch.pitchDeck.cinematographer.aspectRatio}</span>
            <span className="text-slate-600">·</span>
            <span className="text-amber-400">{pitch.pitchDeck.teaser.durationSec}s Teaser</span>
          </div>

          <button
            type="button"
            onClick={() => onOpenDeck(pitch)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1 text-xs font-bold text-indigo-300 transition hover:border-indigo-400 hover:bg-indigo-500/20 hover:text-indigo-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Inspect 5-Agent Deck
          </button>
        </div>

        {/* Preview of latest comments */}
        {pitch.comments.length > 0 ? (
          <div className="mt-3 space-y-1.5">
            {pitch.comments.slice(-2).map((c) => (
              <p key={c.id} className="text-xs leading-relaxed text-slate-300">
                <button
                  type="button"
                  onClick={() => onOpenCreator(c.handle)}
                  className="mr-1.5 font-bold text-slate-100 hover:text-indigo-300"
                >
                  @{c.handle}
                </button>
                {c.text}
                <span className="ml-2 text-[10px] text-slate-500">{c.timestamp}</span>
              </p>
            ))}
            {pitch.comments.length > 2 ? (
              <button
                type="button"
                onClick={() => onOpenDeck(pitch)}
                className="text-xs font-medium text-slate-400 hover:text-indigo-300"
              >
                View all {pitch.comments.length} director notes
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Inline Comment Composer */}
        {showCommentInput ? (
          <form onSubmit={handleCommentSubmit} className="mt-3 flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Drop cinematography notes or hype this pitch..."
              className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-indigo-500 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        ) : null}
      </div>
    </article>
  );
}
