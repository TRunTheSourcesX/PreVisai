import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bookmark,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Film,
  Flame,
  GitFork,
  Globe,
  Heart,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Search,
  Sparkles,
  Trophy,
  Users,
  Volume2,
} from 'lucide-react';
import { REGIONS, REGION_BY_CODE } from '../data/seedData';
import type { PitchPost, RegionCode, RegionFilter, Tournament } from '../types/previs';
import { CountdownTimer } from './CountdownTimer';

interface TournamentsViewProps {
  tournaments: Tournament[];
  selectedRegion: RegionFilter;
  onSelectRegion: (region: RegionFilter) => void;
  pitches: PitchPost[];
  votedPitchIds: string[];
  likedPitchIds: string[];
  savedPitchIds: string[];
  followedHandles: string[];
  currentHandle: string;
  onToggleVote: (pitchId: string) => void;
  onToggleLike: (pitchId: string) => void;
  onToggleSave: (pitchId: string) => void;
  onToggleFollow: (handle: string) => void;
  onOpenDeck: (pitch: PitchPost) => void;
  onOpenCreator: (handle: string) => void;
  onRemixPitch: (pitch: PitchPost) => void;
  onEnterTournament: (tournamentId: string, region: RegionCode) => void;
}

type ViewMode = 'shorts' | 'grid';
type SortKey = 'votes' | 'likes' | 'newest';

interface ShortSlideProps {
  pitch: PitchPost;
  rank: number;
  regionScopeLabel: string;
  isActive: boolean;
  isPaused: boolean;
  isVoted: boolean;
  isLiked: boolean;
  isSaved: boolean;
  isFollowing: boolean;
  isOwnPost: boolean;
  onTogglePause: () => void;
  onToggleVote: (pitchId: string) => void;
  onToggleLike: (pitchId: string) => void;
  onToggleSave: (pitchId: string) => void;
  onToggleFollow: (handle: string) => void;
  onOpenDeck: (pitch: PitchPost) => void;
  onOpenCreator: (handle: string) => void;
  onRemixPitch: (pitch: PitchPost) => void;
}

function ShortSlide({
  pitch,
  rank,
  regionScopeLabel,
  isActive,
  isPaused,
  isVoted,
  isLiked,
  isSaved,
  isFollowing,
  isOwnPost,
  onTogglePause,
  onToggleVote,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onOpenDeck,
  onOpenCreator,
  onRemixPitch,
}: ShortSlideProps) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [heartBurst, setHeartBurst] = useState(false);
  const [voteBurstKey, setVoteBurstKey] = useState(0);

  useEffect(() => {
    setFrameIndex(0);
  }, [pitch.id]);

  useEffect(() => {
    if (!isActive || isPaused || pitch.frames.length <= 1) return;
    const id = window.setInterval(() => {
      setFrameIndex((i) => (i + 1) % pitch.frames.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [isActive, isPaused, pitch.frames.length]);

  const frame = pitch.frames[frameIndex] ?? pitch.frames[0];
  const regionMeta = REGION_BY_CODE[pitch.region];

  const handleDoubleTap = () => {
    if (!isLiked) onToggleLike(pitch.id);
    setHeartBurst(false);
    window.requestAnimationFrame(() => setHeartBurst(true));
    window.setTimeout(() => setHeartBurst(false), 800);
  };

  const handleVoteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isVoted) {
      setVoteBurstKey((k) => k + 1);
    }
    onToggleVote(pitch.id);
  };

  return (
    <article
      data-short-id={pitch.id}
      onDoubleClick={handleDoubleTap}
      className="relative h-full w-full shrink-0 snap-start snap-always overflow-hidden bg-slate-950 select-none touch-manipulation"
    >
      {/* Full-Bleed Cinematic Concept Art Backdrop with Ken Burns Slow-Drift */}
      {pitch.frames.map((f, idx) => {
        const visible = idx === frameIndex;
        const kbClass =
          isActive && visible
            ? `previs-ken-burns-${idx % 3} ${isPaused ? 'previs-ken-burns-paused' : ''}`
            : '';
        return (
          <div
            key={f.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              visible ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            <div className={`h-full w-full ${kbClass}`}>
              <img
                src={f.imageUrl}
                alt={`${pitch.title} — ${f.shotLabel}`}
                loading={isActive && idx === 0 ? undefined : 'lazy'}
                fetchPriority={idx > 0 ? 'low' : undefined}
                className={`h-full w-full object-cover ${f.focalClass ?? 'object-center scale-100'}`}
              />
            </div>
          </div>
        );
      })}

      {/* Authentic subtle 35mm film-grain + cinematic scrim */}
      <div className="previs-film-grain" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/15 to-slate-950/95" />

      {/* Top Storyboard Frame Progress Bars */}
      <div className="absolute inset-x-3.5 top-3 z-20 flex gap-1.5">
        {pitch.frames.map((f, idx) => (
          <button
            key={f.id}
            type="button"
            aria-label={`Jump to storyboard shot ${idx + 1}`}
            onClick={(e) => {
              e.stopPropagation();
              setFrameIndex(idx);
            }}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-700/70 transition hover:bg-slate-600"
          >
            {idx < frameIndex ? (
              <div className="h-full w-full bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400" />
            ) : idx === frameIndex ? (
              <div
                key={`${pitch.id}-${frameIndex}-${isActive}`}
                className={`h-full w-full bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 ${
                  isActive
                    ? `animate-short-progress ${isPaused ? 'previs-ken-burns-paused' : ''}`
                    : 'scale-x-0'
                }`}
              />
            ) : null}
          </button>
        ))}
      </div>

      {/* Top Metadata Badges */}
      <div className="absolute inset-x-3.5 top-7 z-20 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-lg border px-2 py-0.5 font-mono text-xs font-extrabold backdrop-blur ${
              rank === 1
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                : rank === 2
                  ? 'border-slate-300/40 bg-slate-500/25 text-slate-100'
                  : rank === 3
                    ? 'border-pink-400/50 bg-pink-500/20 text-pink-200'
                    : 'border-slate-700/80 bg-slate-950/80 text-slate-200'
            }`}
          >
            #{rank} {regionScopeLabel}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold backdrop-blur ${regionMeta.badgeClass}`}
          >
            <MapPin className="h-3 w-3" />
            {pitch.city}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePause();
          }}
          aria-label={isPaused ? 'Resume teaser cut' : 'Pause teaser cut'}
          className="inline-flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur hover:border-indigo-400 hover:text-white"
        >
          {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          <span>{isPaused ? 'Paused' : `${frameIndex + 1}/${pitch.frames.length}`}</span>
        </button>
      </div>

      {/* Double-tap heart pop + expanding shockwave ring */}
      {heartBurst ? (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <span className="animate-heart-ring absolute h-24 w-24 rounded-full border-2 border-pink-400/80 bg-pink-500/15" />
          <Heart className="animate-heart-pop relative h-24 w-24 fill-pink-400 text-pink-300 drop-shadow-[0_0_28px_rgba(244,114,182,0.85)]" />
        </div>
      ) : null}

      {/* Right-Edge Instagram Reels / Shorts Vertical Action Rail */}
      <div
        className={`absolute right-3 bottom-6 z-20 flex flex-col items-center gap-3.5 transition-all duration-500 ease-out ${
          isActive ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-50'
        }`}
      >
        {/* Hero Vote Action with radial halo burst */}
        <button
          type="button"
          onClick={handleVoteClick}
          aria-label={isVoted ? 'Remove vote' : 'Vote for this pitch'}
          className="group flex flex-col items-center gap-1 focus:outline-none"
        >
          <span className="relative flex h-12 w-12 items-center justify-center">
            {voteBurstKey > 0 && isVoted ? (
              <span
                key={voteBurstKey}
                className="previs-burst-ring pointer-events-none absolute inset-0 rounded-full border-2 border-purple-300/90"
              />
            ) : null}
            <span
              className={`relative flex h-12 w-12 items-center justify-center rounded-full border transition active:scale-95 ${
                isVoted
                  ? 'previs-vote-glow previs-vote-pop border-purple-300/80 bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 text-white'
                  : 'previs-cta-glow border-indigo-400/60 bg-indigo-600/95 text-white hover:bg-indigo-500'
              }`}
            >
              <Trophy className="h-5 w-5 text-amber-300 transition group-hover:scale-110" />
            </span>
          </span>
          <span
            key={pitch.votes}
            className="previs-digit-tick rounded-md bg-slate-950/80 px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-white tabular-nums backdrop-blur"
          >
            {pitch.votes}
          </span>
          <span className="text-[10px] font-bold tracking-wide text-indigo-200 uppercase drop-shadow">
            {isVoted ? 'Voted' : 'Vote'}
          </span>
        </button>

        {/* Heart Like */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleLike(pitch.id);
          }}
          aria-label="Like pitch"
          className="flex flex-col items-center gap-1 text-slate-100 transition hover:scale-105"
        >
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur ${
              isLiked
                ? 'border-pink-400/60 bg-pink-500/25 text-pink-400'
                : 'border-slate-700/80 bg-slate-950/75 text-slate-100 hover:border-pink-400/50'
            }`}
          >
            <Heart className={`h-5 w-5 ${isLiked ? 'previs-like-pop fill-pink-400' : ''}`} />
          </span>
          <span className="font-mono text-[11px] font-bold tabular-nums drop-shadow">
            {pitch.likes}
          </span>
        </button>

        {/* 5-Agent Deck Inspector */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDeck(pitch);
          }}
          aria-label="Inspect 5-Agent Pitch Deck"
          className="flex flex-col items-center gap-1 text-slate-100 transition hover:scale-105"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-indigo-400/50 bg-slate-950/75 text-indigo-300 backdrop-blur hover:bg-indigo-500/25">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="text-[10px] font-bold text-indigo-200 drop-shadow">Deck</span>
        </button>

        {/* Comments */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDeck(pitch);
          }}
          aria-label="Open director notes"
          className="flex flex-col items-center gap-1 text-slate-100 transition hover:scale-105"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/75 backdrop-blur hover:border-slate-500">
            <MessageCircle className="h-4.5 w-4.5" />
          </span>
          <span className="font-mono text-[11px] font-bold tabular-nums drop-shadow">
            {pitch.comments.length}
          </span>
        </button>

        {/* Remix */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemixPitch(pitch);
          }}
          aria-label="Remix pitch in Studio"
          className="flex flex-col items-center gap-1 text-slate-100 transition hover:scale-105"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/75 text-purple-300 backdrop-blur hover:border-purple-400/60">
            <GitFork className="h-4.5 w-4.5" />
          </span>
        </button>

        {/* Save */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(pitch.id);
          }}
          aria-label="Save pitch"
          className="flex flex-col items-center gap-1 text-slate-100 transition hover:scale-105"
        >
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur ${
              isSaved
                ? 'border-indigo-400/60 bg-indigo-500/25 text-indigo-300'
                : 'border-slate-700/80 bg-slate-950/75 text-slate-200 hover:border-slate-500'
            }`}
          >
            <Bookmark className={`h-4.5 w-4.5 ${isSaved ? 'previs-bookmark-pop fill-indigo-400' : ''}`} />
          </span>
        </button>
      </div>

      {/* Bottom Comfortable Director + Pitch Info Overlay */}
      <div
        className={`absolute inset-x-0 bottom-0 z-10 pr-20 pb-5 pl-4 transition-all duration-500 ease-out ${
          isActive ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-45'
        }`}
      >
        {/* Creator Row */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenCreator(pitch.creatorHandle);
            }}
            className="previs-story-ring shrink-0 rounded-full p-[2px]"
          >
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-950 bg-gradient-to-tr ${pitch.creatorAvatarGradient} text-xs font-extrabold text-white`}
            >
              {pitch.creatorName.slice(0, 2).toUpperCase()}
            </div>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenCreator(pitch.creatorHandle);
                }}
                className="truncate text-sm font-extrabold text-white drop-shadow hover:text-indigo-300"
              >
                @{pitch.creatorHandle}
              </button>
              {!isOwnPost ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFollow(pitch.creatorHandle);
                  }}
                  className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold backdrop-blur transition ${
                    isFollowing
                      ? 'border-slate-600/80 bg-slate-900/70 text-slate-300'
                      : 'border-indigo-400/60 bg-indigo-500/25 text-white hover:bg-indigo-500/40'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              ) : null}
            </div>
            <p className="text-[11px] font-medium text-slate-300">
              {pitch.genre} · {pitch.creatorBadge}
            </p>
          </div>
        </div>

        {/* Title & Logline */}
        <h3 className="mt-2.5 text-xl font-extrabold tracking-tight text-white drop-shadow">
          {pitch.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-200 drop-shadow">
          {pitch.logline}
        </p>

        {/* Teaser Agent Voiceover Subtitle Pill */}
        <div
          key={`${pitch.id}-vo-${frameIndex}`}
          className="previs-vo-enter mt-2.5 flex items-start gap-2 rounded-xl border border-amber-400/35 bg-slate-950/80 px-3 py-2 backdrop-blur"
        >
          <Volume2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
          <p className="text-xs font-medium italic text-amber-100">{frame.voiceoverLine}</p>
        </div>

        {/* Shot Spec Pill */}
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
          <span className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-950/75 px-2 py-0.5 backdrop-blur">
            <Camera className="h-3 w-3 text-indigo-400" />
            {frame.cameraSpec}
          </span>
          <span className="rounded-md bg-slate-950/65 px-2 py-0.5 font-mono text-[10px] text-slate-300 backdrop-blur">
            {frame.shotLabel}
          </span>
        </div>
      </div>
    </article>
  );
}

export function TournamentsView({
  tournaments,
  selectedRegion,
  onSelectRegion,
  pitches,
  votedPitchIds,
  likedPitchIds,
  savedPitchIds,
  followedHandles,
  currentHandle,
  onToggleVote,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onOpenDeck,
  onOpenCreator,
  onRemixPitch,
  onEnterTournament,
}: TournamentsViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('shorts');
  const [sortBy, setSortBy] = useState<SortKey>('votes');
  const [onlyMyVotes, setOnlyMyVotes] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  const scrollerRef = useRef<HTMLDivElement>(null);

  const activeTournament = useMemo(
    () =>
      selectedRegion === 'ALL'
        ? tournaments[0]
        : tournaments.find((t) => t.region === selectedRegion) ?? tournaments[0],
    [tournaments, selectedRegion]
  );

  // Filter pitches by selected region (or ALL for Global Finals Showcase)
  const regionEntries = useMemo(() => {
    const contestPitches = pitches.filter((p) => Boolean(p.tournamentId));
    if (selectedRegion === 'ALL') return contestPitches;
    return contestPitches.filter((p) => p.region === selectedRegion);
  }, [pitches, selectedRegion]);

  // Live ranking by votes within selected region scope
  const rankedByVotes = useMemo(() => {
    return [...regionEntries].sort((a, b) => b.votes - a.votes || b.likes - a.likes);
  }, [regionEntries]);

  const rankMap = useMemo(() => {
    const map = new Map<string, number>();
    rankedByVotes.forEach((p, idx) => map.set(p.id, idx + 1));
    return map;
  }, [rankedByVotes]);

  const totalVotes = useMemo(
    () => regionEntries.reduce((acc, p) => acc + p.votes, 0),
    [regionEntries]
  );

  const myVotesInScope = useMemo(
    () => regionEntries.filter((p) => votedPitchIds.includes(p.id)).length,
    [regionEntries, votedPitchIds]
  );

  // Keep Shorts feed order stable during voting (ordered by votes when entering region, or by chosen sort)
  const shortsList = rankedByVotes;

  const filteredGridEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = [...regionEntries];
    if (onlyMyVotes) {
      list = list.filter((p) => votedPitchIds.includes(p.id));
    }
    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.logline.toLowerCase().includes(q) ||
          p.creatorHandle.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.genre.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'votes') {
      list.sort((a, b) => b.votes - a.votes || b.likes - a.likes);
    } else if (sortBy === 'likes') {
      list.sort((a, b) => b.likes - a.likes || b.votes - a.votes);
    } else {
      list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    }
    return list;
  }, [regionEntries, onlyMyVotes, votedPitchIds, query, sortBy]);

  // Reset scroll to first Short when changing Region
  useEffect(() => {
    setActiveIndex(0);
    setPendingIndex(null);
    if (scrollerRef.current) {
      scrollerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [selectedRegion, viewMode]);

  // Modern Web Guidance: scrollsnapchanging + scrollsnapchange (snapTargetBlock) with mandatory rAF + scrollend fallback
  useEffect(() => {
    if (viewMode !== 'shorts') return;
    const container = scrollerRef.current;
    if (!container) return;

    const getItems = () => Array.from(container.querySelectorAll<HTMLElement>('[data-short-id]'));

    const findClosestIndex = () => {
      const items = getItems();
      if (items.length === 0) return 0;
      const center = container.scrollTop + container.clientHeight / 2;
      let closest = 0;
      let minDist = Infinity;
      items.forEach((el, idx) => {
        const elCenter = el.offsetTop + el.offsetHeight / 2;
        const dist = Math.abs(center - elCenter);
        if (dist < minDist) {
          minDist = dist;
          closest = idx;
        }
      });
      return closest;
    };

    // Sync initial position
    setActiveIndex(findClosestIndex());

    if ('onscrollsnapchanging' in Element.prototype) {
      const onSnapChanging = (event: Event) => {
        const target = (event as Event & { snapTargetBlock?: Element | null }).snapTargetBlock;
        if (!target) return;
        const idx = getItems().indexOf(target as HTMLElement);
        if (idx !== -1) setPendingIndex(idx);
      };
      const onSnapChange = (event: Event) => {
        const target = (event as Event & { snapTargetBlock?: Element | null }).snapTargetBlock;
        const idx = target ? getItems().indexOf(target as HTMLElement) : findClosestIndex();
        if (idx !== -1) {
          setActiveIndex(idx);
          setPendingIndex(null);
        }
      };
      container.addEventListener('scrollsnapchanging', onSnapChanging);
      container.addEventListener('scrollsnapchange', onSnapChange);
      return () => {
        container.removeEventListener('scrollsnapchanging', onSnapChanging);
        container.removeEventListener('scrollsnapchange', onSnapChange);
      };
    }

    // Fallback for browsers without native scroll snap events: scroll + requestAnimationFrame + scrollend
    let rafId: number | null = null;
    let settleTimer: number | undefined;

    const promote = () => {
      const idx = findClosestIndex();
      setActiveIndex(idx);
      setPendingIndex(null);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          setPendingIndex(findClosestIndex());
        });
      }
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(promote, 110);
    };

    const onScrollEnd = () => {
      window.clearTimeout(settleTimer);
      promote();
    };

    container.addEventListener('scroll', onScroll, { passive: true });
    container.addEventListener('scrollend', onScrollEnd);
    return () => {
      container.removeEventListener('scroll', onScroll);
      container.removeEventListener('scrollend', onScrollEnd);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
    };
  }, [viewMode, shortsList.length, selectedRegion]);

  const scrollToShortIndex = useCallback(
    (index: number) => {
      const container = scrollerRef.current;
      if (!container) return;
      const clamped = Math.max(0, Math.min(shortsList.length - 1, index));
      const target = container.querySelectorAll<HTMLElement>('[data-short-id]')[clamped];
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveIndex(clamped);
        setPendingIndex(null);
      }
    },
    [shortsList.length]
  );

  // Comfortable keyboard navigation in Shorts mode (ArrowUp/Down, V to Vote, Space to Pause)
  useEffect(() => {
    if (viewMode !== 'shorts') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('dialog[open]')) return;

      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        scrollToShortIndex(activeIndex + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        scrollToShortIndex(activeIndex - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key.toLowerCase() === 'v') {
        const current = shortsList[activeIndex];
        if (current) onToggleVote(current.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, activeIndex, scrollToShortIndex, shortsList, onToggleVote]);

  const currentHighlightedIndex = pendingIndex ?? activeIndex;
  const topVoteCount = Math.max(1, rankedByVotes[0]?.votes ?? 1);
  const regionScopeLabel = selectedRegion === 'ALL' ? 'Global' : selectedRegion;
  const targetEnterRegion: RegionCode = selectedRegion === 'ALL' ? 'NA' : selectedRegion;
  const targetEnterTournamentId =
    tournaments.find((t) => t.region === targetEnterRegion)?.id ?? tournaments[0].id;

  return (
    <div className="space-y-5">
      {/* Compact Header + Shorts/Grid Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-0.5 text-[11px] font-bold text-indigo-300">
            <Globe className="h-3.5 w-3.5 text-pink-400" />
            Regional Pitch Tournaments · Season 04
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            <span className="previs-gradient-text">
              {selectedRegion === 'ALL'
                ? 'Global Shorts Arena'
                : activeTournament.title}
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Shorts vs Grid comfortable switcher */}
          <div
            role="tablist"
            aria-label="Tournament view style"
            className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'shorts'}
              onClick={() => setViewMode('shorts')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'shorts'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Clapperboard className="h-3.5 w-3.5" />
              Shorts
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
          </div>

          <button
            type="button"
            onClick={() => onEnterTournament(targetEnterTournamentId, targetEnterRegion)}
            className="previs-cta-glow inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Enter {selectedRegion === 'ALL' ? 'Regional' : selectedRegion}
          </button>
        </div>
      </div>

      {/* Regional Selector Bar (Tournaments Go By Region!) */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onSelectRegion('ALL')}
          className={`flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
            selectedRegion === 'ALL'
              ? 'border-indigo-400/70 bg-indigo-500/20 text-white shadow-[0_0_16px_rgba(79,70,229,0.25)]'
              : 'border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700 hover:text-white'
          }`}
        >
          <Globe className="h-3.5 w-3.5 text-indigo-400" />
          <span>All Regions</span>
          <span className="rounded-md bg-slate-950/70 px-1.5 py-0.5 font-mono text-[10px] text-indigo-300">
            {pitches.filter((p) => Boolean(p.tournamentId)).length}
          </span>
        </button>

        {REGIONS.map((reg) => {
          const isSelected = selectedRegion === reg.code;
          const count = pitches.filter(
            (p) => Boolean(p.tournamentId) && p.region === reg.code
          ).length;
          return (
            <button
              key={reg.code}
              type="button"
              onClick={() => onSelectRegion(reg.code)}
              className={`flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                isSelected
                  ? 'border-indigo-400/70 bg-indigo-500/20 text-white shadow-[0_0_16px_rgba(79,70,229,0.25)]'
                  : 'border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-pink-400" />
              <span>{reg.name}</span>
              <span className="rounded-md bg-slate-950/70 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* SHORTS MODE: Comfortable Vertical Scroll-Snap Player + Regional Panel */}
      {/* ===================================================================== */}
      {viewMode === 'shorts' ? (
        <div className="mx-auto flex max-w-[920px] flex-col items-center justify-center gap-6 lg:flex-row lg:items-start">
          {/* Center Stage: Shorts Viewport + Comfortable Desktop Up/Down Stepper */}
          <div className="flex w-full max-w-[490px] items-center justify-center gap-3">
            <div className="relative w-full max-w-[430px]">
              {shortsList.length === 0 ? (
                <div className="flex h-[min(74dvh,690px)] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/60 p-8 text-center">
                  <Trophy className="h-10 w-10 text-slate-600" />
                  <p className="mt-3 text-sm font-bold text-slate-200">
                    No Shorts in this region yet
                  </p>
                  <button
                    type="button"
                    onClick={() => onEnterTournament(targetEnterTournamentId, targetEnterRegion)}
                    className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    Be the First to Enter
                  </button>
                </div>
              ) : (
                <div
                  ref={scrollerRef}
                  tabIndex={0}
                  role="region"
                  aria-label="Regional Tournament Shorts feed"
                  className="no-scrollbar relative h-[min(76dvh,710px)] w-full snap-y snap-mandatory overflow-y-auto rounded-2xl border border-slate-800 bg-slate-950 shadow-[0_0_45px_rgba(79,70,229,0.16)] focus:ring-2 focus:ring-indigo-500/50 focus:outline-none"
                >
                  {shortsList.map((pitch, idx) => (
                    <ShortSlide
                      key={pitch.id}
                      pitch={pitch}
                      rank={rankMap.get(pitch.id) ?? idx + 1}
                      regionScopeLabel={regionScopeLabel}
                      isActive={idx === activeIndex}
                      isPaused={paused}
                      isVoted={votedPitchIds.includes(pitch.id)}
                      isLiked={likedPitchIds.includes(pitch.id)}
                      isSaved={savedPitchIds.includes(pitch.id)}
                      isFollowing={followedHandles.includes(pitch.creatorHandle)}
                      isOwnPost={pitch.creatorHandle === currentHandle}
                      onTogglePause={() => setPaused((p) => !p)}
                      onToggleVote={onToggleVote}
                      onToggleLike={onToggleLike}
                      onToggleSave={onToggleSave}
                      onToggleFollow={onToggleFollow}
                      onOpenDeck={onOpenDeck}
                      onOpenCreator={onOpenCreator}
                      onRemixPitch={onRemixPitch}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Comfortable Floating Prev / Next Reel Controls (Desktop & Tablet) */}
            {shortsList.length > 1 ? (
              <div className="hidden flex-col items-center gap-2.5 sm:flex">
                <button
                  type="button"
                  onClick={() => scrollToShortIndex(activeIndex - 1)}
                  disabled={activeIndex <= 0}
                  aria-label="Previous pitch short"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-slate-200 shadow-lg transition hover:border-indigo-400 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronUp className="h-5 w-5" />
                </button>
                <span className="font-mono text-[11px] font-bold text-slate-400 tabular-nums">
                  {activeIndex + 1}/{shortsList.length}
                </span>
                <button
                  type="button"
                  onClick={() => scrollToShortIndex(activeIndex + 1)}
                  disabled={activeIndex >= shortsList.length - 1}
                  aria-label="Next pitch short"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-slate-200 shadow-lg transition hover:border-indigo-400 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronDown className="h-5 w-5" />
                </button>
              </div>
            ) : null}
          </div>

          {/* Right Companion Panel: Regional Info + Live Synced Leaderboard */}
          <aside className="w-full max-w-[430px] space-y-4 lg:w-[360px] lg:shrink-0">
            {/* Regional Bracket / Countdown Card */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-pink-300 uppercase">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-pink-400" />
                  {selectedRegion === 'ALL' ? '4 Regional Qualifiers Live' : 'Regional Qualifier Live'}
                </span>
                <span className="font-mono text-xs font-bold text-indigo-300 tabular-nums">
                  {totalVotes} votes
                </span>
              </div>

              <h2 className="mt-2 text-base font-extrabold text-white">
                {selectedRegion === 'ALL'
                  ? 'Season 04 · Global Contenders'
                  : activeTournament.title}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-indigo-300">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {selectedRegion === 'ALL'
                  ? 'North America · Asia-Pacific · Europe · Latin America'
                  : activeTournament.hubCities}
              </p>

              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                {selectedRegion === 'ALL'
                  ? 'Swipe through every regional contender in one continuous Shorts stream. Filter by region above to vote within a specific bracket.'
                  : activeTournament.brief}
              </p>

              <div className="mt-3.5 flex flex-col gap-2.5 rounded-xl border border-slate-800/90 bg-slate-950/80 p-3">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                  <span>Voting Closes In</span>
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {myVotesInScope} Your Votes
                  </span>
                </div>
                <CountdownTimer endsAtIso={activeTournament.endsAtIso} />
              </div>

              <div className="mt-3 flex items-start gap-1.5 text-[11px] leading-snug font-semibold text-amber-200">
                <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{activeTournament.prize}</span>
              </div>
            </section>

            {/* Synced Regional Leaderboard (Click any row to jump directly to its Short!) */}
            <section
              aria-label="Live regional standings"
              className="rounded-2xl border border-slate-800 bg-slate-900 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-200 uppercase">
                  <Flame className="h-4 w-4 text-amber-400" />
                  {selectedRegion === 'ALL'
                    ? 'Global Standings'
                    : `${REGION_BY_CODE[selectedRegion].shortName} Standings`}
                </h3>
                <span className="text-[11px] text-slate-500">Tap to jump</span>
              </div>

              <div className="max-h-[290px] space-y-2 overflow-y-auto pr-1">
                {shortsList.map((entry, idx) => {
                  const isWatching = idx === currentHighlightedIndex;
                  const isVoted = votedPitchIds.includes(entry.id);
                  return (
                    <div
                      key={entry.id}
                      aria-current={isWatching ? 'true' : undefined}
                      className={`flex items-center gap-2.5 rounded-xl border p-2 transition ${
                        isWatching
                          ? 'border-indigo-400/70 bg-indigo-500/15 shadow-[0_0_16px_rgba(79,70,229,0.2)]'
                          : 'border-slate-800/90 bg-slate-950/75 hover:border-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => scrollToShortIndex(idx)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold ${
                            idx === 0
                              ? 'bg-amber-500/20 text-amber-300'
                              : idx === 1
                                ? 'bg-slate-400/20 text-slate-200'
                                : idx === 2
                                  ? 'bg-pink-500/20 text-pink-300'
                                  : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <img
                          src={entry.frames[0]?.imageUrl}
                          alt={entry.title}
                          loading="lazy"
                          className="h-9 w-12 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            {isWatching ? (
                              <span
                                title="Currently playing"
                                className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-indigo-400 shadow-[0_0_8px_#818cf8]"
                              />
                            ) : null}
                            <p className="truncate text-xs font-bold text-white">{entry.title}</p>
                          </div>
                          <p className="truncate text-[11px] text-slate-400">
                            @{entry.creatorHandle} · {entry.region}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleVote(entry.id)}
                        className={`shrink-0 rounded-lg px-2 py-1 font-mono text-[11px] font-bold tabular-nums transition ${
                          isVoted
                            ? 'bg-purple-600 text-white'
                            : 'border border-indigo-500/40 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-600 hover:text-white'
                        }`}
                      >
                        {isVoted ? `✓ ${entry.votes}` : `+ ${entry.votes}`}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2.5 text-[11px] text-slate-500">
                <span>Scroll or ↑ / ↓ to swipe Shorts</span>
                <span className="font-mono text-slate-400">V = Vote · Space = Pause</span>
              </div>
            </section>
          </aside>
        </div>
      ) : (
        /* ===================================================================== */
        /* GRID MODE: Classic Instagram-style Regional Entry Grid                */
        /* ===================================================================== */
        <div className="space-y-5">
          {/* Compact Regional Banner */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${activeTournament.accentBadgeClass}`}
                >
                  {selectedRegion === 'ALL' ? '#GlobalQualifiers' : activeTournament.themeTag}
                </span>
                <span className="text-xs text-slate-400">
                  {selectedRegion === 'ALL'
                    ? 'All 4 Regional Open Tournaments'
                    : activeTournament.hubCities}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-300">
                {selectedRegion === 'ALL'
                  ? 'Compare every regional entry side-by-side or click any card to jump into Shorts mode.'
                  : activeTournament.brief}
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 sm:items-end">
              <CountdownTimer endsAtIso={activeTournament.endsAtIso} />
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Film className="h-3.5 w-3.5 text-indigo-400" />
                  <strong className="text-white">{regionEntries.length}</strong> entries
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-purple-400" />
                  <strong className="text-white">{totalVotes}</strong> votes
                </span>
              </div>
            </div>
          </section>

          {/* Filter & Sort Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/70 p-3">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, city, genre, @creator..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2 pr-3 pl-9 text-xs text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'votes', label: 'Top Voted' },
                  { id: 'likes', label: 'Most Liked' },
                  { id: 'newest', label: 'Newest' },
                ] as { id: SortKey; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSortBy(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    sortBy === tab.id
                      ? 'border border-indigo-500/50 bg-indigo-500/20 text-indigo-200'
                      : 'border border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setOnlyMyVotes((v) => !v)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  onlyMyVotes
                    ? 'border-purple-400/60 bg-purple-500/20 text-purple-200'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                My Votes ({myVotesInScope})
              </button>
            </div>
          </div>

          {/* 3-Column Visual Grid */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredGridEntries.map((entry, idx) => {
              const rank = rankMap.get(entry.id) ?? 99;
              const isVoted = votedPitchIds.includes(entry.id);
              const isLiked = likedPitchIds.includes(entry.id);
              const votePct = Math.round((entry.votes / topVoteCount) * 100);
              const regMeta = REGION_BY_CODE[entry.region];

              return (
                <article
                  key={entry.id}
                  style={{ '--stagger': idx } as React.CSSProperties}
                  className={`previs-card-enter group flex flex-col overflow-hidden rounded-2xl border bg-slate-900 transition duration-300 hover:-translate-y-1 ${
                    isVoted
                      ? 'border-purple-500/50 shadow-[0_0_24px_rgba(168,85,247,0.16)]'
                      : 'border-slate-800 hover:border-indigo-500/45 hover:shadow-[0_12px_30px_rgba(2,6,23,0.65)]'
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-950">
                    <button
                      type="button"
                      onClick={() => {
                        const targetIdx = shortsList.findIndex((p) => p.id === entry.id);
                        setViewMode('shorts');
                        if (targetIdx !== -1) {
                          window.setTimeout(() => scrollToShortIndex(targetIdx), 60);
                        }
                      }}
                      className="block h-full w-full text-left focus:outline-none"
                    >
                      <img
                        src={entry.frames[0]?.imageUrl}
                        alt={`${entry.title} regional entry`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                    </button>

                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span
                        className={`rounded-lg border px-2 py-0.5 font-mono text-xs font-extrabold backdrop-blur ${
                          rank === 1
                            ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                            : rank === 2
                              ? 'border-slate-300/40 bg-slate-500/25 text-slate-100'
                              : rank === 3
                                ? 'border-pink-400/50 bg-pink-500/20 text-pink-200'
                                : 'border-slate-700/80 bg-slate-950/80 text-slate-300'
                        }`}
                      >
                        #{rank}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg border bg-slate-950/85 px-2 py-0.5 text-[10px] font-bold backdrop-blur ${regMeta.badgeClass}`}
                      >
                        {entry.region} · {entry.city.split(',')[0]}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleLike(entry.id)}
                      aria-label="Like entry"
                      className={`absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold backdrop-blur transition ${
                        isLiked
                          ? 'border-pink-500/50 bg-pink-500/25 text-pink-300'
                          : 'border-slate-700/70 bg-slate-950/75 text-slate-300 hover:text-white'
                      }`}
                    >
                      <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-pink-400' : ''}`} />
                      <span className="tabular-nums">{entry.likes}</span>
                    </button>

                    <div className="pointer-events-none absolute inset-x-3 bottom-2.5">
                      <h4 className="text-base font-extrabold tracking-tight text-white drop-shadow">
                        {entry.title}
                      </h4>
                      <p className="text-[11px] font-medium text-indigo-300">
                        {entry.pitchDeck.cinematographer.primaryLens}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-3.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => onOpenCreator(entry.creatorHandle)}
                        className="font-bold text-slate-200 hover:text-indigo-300"
                      >
                        @{entry.creatorHandle}
                      </button>
                      <span className="text-[11px] text-slate-400">{entry.genre}</span>
                    </div>

                    <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-400">
                      {entry.logline}
                    </p>

                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-300">Regional Votes</span>
                        <span className="font-mono font-bold text-indigo-300 tabular-nums">
                          {entry.votes}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-400 to-pink-400 transition-all duration-300"
                          style={{ width: `${Math.max(8, votePct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleVote(entry.id)}
                        className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                          isVoted
                            ? 'previs-vote-glow border border-purple-400/70 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white'
                            : 'previs-cta-glow bg-indigo-600 text-white hover:bg-indigo-500'
                        }`}
                      >
                        <Trophy className="h-3.5 w-3.5 text-amber-300" />
                        {isVoted ? 'Voted ✓' : 'Vote Favorite'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenDeck(entry)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-indigo-400 hover:text-white"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                        Deck
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
