import { useEffect, useState } from 'react';
import {
  Bookmark,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GitFork,
  Heart,
  MessageCircle,
  Pause,
  Play,
  Send,
  ShieldCheck,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import type { AgentKey, PitchPost, Tournament } from '../types/previs';
import { FIVE_AGENTS } from '../utils/pitchGenerator';
import { ModalDialog } from './ModalDialog';

interface PitchDeckModalProps {
  pitch: PitchPost | null;
  tournament?: Tournament;
  isLiked: boolean;
  isSaved: boolean;
  isVoted: boolean;
  onClose: () => void;
  onToggleLike: (pitchId: string) => void;
  onToggleSave: (pitchId: string) => void;
  onToggleVote: (pitchId: string) => void;
  onAddComment: (pitchId: string, text: string) => void;
  onRemixPitch: (pitch: PitchPost) => void;
  onOpenCreator: (handle: string) => void;
}

type InspectorTab = AgentKey | 'comments';

export function PitchDeckModal({
  pitch,
  tournament,
  isLiked,
  isSaved,
  isVoted,
  onClose,
  onToggleLike,
  onToggleSave,
  onToggleVote,
  onAddComment,
  onRemixPitch,
  onOpenCreator,
}: PitchDeckModalProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>('writer');
  const [frameIndex, setFrameIndex] = useState(0);
  const [playingTeaser, setPlayingTeaser] = useState(false);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    setActiveTab('writer');
    setFrameIndex(0);
    setPlayingTeaser(false);
    setCommentText('');
  }, [pitch?.id]);

  useEffect(() => {
    if (!playingTeaser || !pitch) return;
    const id = window.setInterval(() => {
      setFrameIndex((i) => (i + 1) % pitch.frames.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [playingTeaser, pitch]);

  const frame = pitch?.frames[frameIndex] ?? pitch?.frames[0];

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pitch || !commentText.trim()) return;
    onAddComment(pitch.id, commentText.trim());
    setCommentText('');
  };

  return (
    <ModalDialog
      open={Boolean(pitch)}
      onClose={onClose}
      labelledBy="pitch-deck-modal-title"
      panelClassName="w-full max-w-5xl px-3 py-4"
    >
      {pitch && frame ? (
        <div className="flex max-h-[90dvh] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl lg:flex-row">
          {/* Left Stage: Storyboard Frames & Teaser Cut */}
          <div className="flex flex-col border-b border-slate-800 bg-slate-950 lg:w-[54%] lg:border-r lg:border-b-0">
            <div className="relative aspect-[16/10] w-full flex-1 overflow-hidden bg-slate-950">
              <div
                key={`${pitch.id}-deck-kb-${frameIndex}-${playingTeaser}`}
                className={`h-full w-full ${playingTeaser ? `previs-ken-burns-${frameIndex % 3}` : ''}`}
              >
                <img
                  src={frame.imageUrl}
                  alt={`${pitch.title} — ${frame.shotLabel}`}
                  className={`h-full w-full object-cover transition-all duration-600 ${frame.focalClass ?? 'object-center scale-100'}`}
                />
              </div>
              <div className="previs-film-grain" aria-hidden="true" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/50" />

              {/* Top controls */}
              <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                <span className="rounded-lg border border-slate-700/80 bg-slate-950/85 px-2.5 py-1 text-[11px] font-bold tracking-wider text-slate-200 backdrop-blur">
                  {frame.shotLabel} · {frameIndex + 1}/{pitch.frames.length}
                </span>

                <button
                  type="button"
                  onClick={() => setPlayingTeaser((p) => !p)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold backdrop-blur transition ${
                    playingTeaser
                      ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                      : 'border-slate-700 bg-slate-950/85 text-slate-200 hover:border-indigo-400'
                  }`}
                >
                  {playingTeaser ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {playingTeaser ? 'Pause Teaser' : 'Play Still-Frame Teaser'}
                </button>
              </div>

              {/* Navigation Arrows */}
              {pitch.frames.length > 1 ? (
                <>
                  <button
                    type="button"
                    aria-label="Previous frame"
                    onClick={() =>
                      setFrameIndex((i) => (i === 0 ? pitch.frames.length - 1 : i - 1))
                    }
                    className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full border border-slate-700 bg-slate-950/80 p-2 text-slate-200 hover:border-indigo-400 hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next frame"
                    onClick={() => setFrameIndex((i) => (i + 1) % pitch.frames.length)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full border border-slate-700 bg-slate-950/80 p-2 text-slate-200 hover:border-indigo-400 hover:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              ) : null}

              {/* Subtitle / Shot Spec Footer */}
              <div className="absolute inset-x-3 bottom-3 space-y-2">
                <div
                  key={`${pitch.id}-deck-vo-${frameIndex}`}
                  className="previs-vo-enter flex items-start gap-2 rounded-xl border border-amber-400/30 bg-slate-950/85 px-3 py-2 backdrop-blur"
                >
                  <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <p className="text-xs italic text-amber-100">{frame.voiceoverLine}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Camera className="h-3.5 w-3.5 text-indigo-400" />
                    {frame.cameraSpec}
                  </span>
                  <span className="text-slate-400">{frame.lighting}</span>
                </div>
              </div>
            </div>

            {/* Thumbnail Strip */}
            <div className="flex items-center gap-2 border-t border-slate-800/80 p-3">
              {pitch.frames.map((f, idx) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setPlayingTeaser(false);
                    setFrameIndex(idx);
                  }}
                  className={`relative h-14 w-24 overflow-hidden rounded-lg border-2 transition ${
                    idx === frameIndex
                      ? 'border-indigo-400 ring-2 ring-indigo-500/30'
                      : 'border-slate-800 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={f.imageUrl}
                    alt={f.shotLabel}
                    className={`h-full w-full object-cover ${f.focalClass ?? ''}`}
                  />
                </button>
              ))}
              <div className="ml-auto hidden text-right text-[11px] text-slate-400 sm:block">
                <p className="font-semibold text-slate-200">
                  Generated in {pitch.aiAgentTimeSec}s
                </p>
                <p>5-Agent PreVis.ai Deck</p>
              </div>
            </div>
          </div>

          {/* Right Panel: 5-Agent Pitch Deck + Tournament Voting + Comments */}
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 p-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="pitch-deck-modal-title"
                    className="text-lg font-extrabold tracking-tight text-white"
                  >
                    {pitch.title}
                  </h2>
                  <span className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                    {pitch.genre}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCreator(pitch.creatorHandle);
                  }}
                  className="mt-0.5 text-xs font-semibold text-indigo-300 hover:text-indigo-200"
                >
                  Directed by @{pitch.creatorHandle} · {pitch.creatorBadge}
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close pitch deck"
                className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-400 hover:border-slate-700 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tournament Vote CTA Bar */}
            {tournament ? (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-indigo-500/10 px-4 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-indigo-200">
                    🏆 {tournament.title}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Live community tally: <strong className="text-white">{pitch.votes}</strong> votes
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleVote(pitch.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    isVoted
                      ? 'previs-vote-glow border border-purple-400/70 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white'
                      : 'previs-cta-glow bg-indigo-600 text-white hover:bg-indigo-500'
                  }`}
                >
                  <Trophy className="h-3.5 w-3.5 text-amber-300" />
                  {isVoted ? 'Voted ✓' : 'Cast Vote'}
                </button>
              </div>
            ) : null}

            {/* 5-Agent + Comments Tab Bar */}
            <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-slate-800 bg-slate-950/60 px-3 py-2">
              {FIVE_AGENTS.map((agent) => {
                const selected = activeTab === agent.key;
                return (
                  <button
                    key={agent.key}
                    type="button"
                    onClick={() => setActiveTab(agent.key)}
                    className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                      selected
                        ? agent.badgeClass
                        : 'border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                    }`}
                  >
                    {agent.shortName}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setActiveTab('comments')}
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                  activeTab === 'comments'
                    ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-200'
                    : 'border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Notes ({pitch.comments.length})
              </button>
            </div>

            {/* Tab Content Area */}
            <div key={activeTab} className="previs-view-enter flex-1 overflow-y-auto p-4 text-sm">
              {activeTab === 'writer' ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-bold tracking-wider text-indigo-400 uppercase">
                      Logline
                    </h3>
                    <p className="mt-1 leading-relaxed text-slate-200">
                      {pitch.pitchDeck.writer.logline}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold tracking-wider text-indigo-400 uppercase">
                      Three-Act Story Treatment
                    </h3>
                    <p className="mt-1 leading-relaxed text-slate-300">
                      {pitch.pitchDeck.writer.treatment}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold tracking-wider text-indigo-400 uppercase">
                      Sample Scene Beat
                    </h3>
                    <pre className="mt-1.5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-slate-300">
                      {pitch.pitchDeck.writer.sampleScene}
                    </pre>
                  </div>
                </div>
              ) : null}

              {activeTab === 'clearance' ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="h-6 w-6 text-emerald-400" />
                      <div>
                        <p className="text-sm font-bold text-emerald-200">
                          Clearance Status: {pitch.pitchDeck.clearance.status}
                        </p>
                        <p className="text-xs text-emerald-300/80">
                          Cleared for public showcase &amp; tournament voting
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xl font-extrabold text-emerald-300">
                      {pitch.pitchDeck.clearance.originalityScore}%
                    </span>
                  </div>
                  <ul className="space-y-2">
                    {pitch.pitchDeck.clearance.notes.map((note) => (
                      <li
                        key={note}
                        className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-purple-400" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {activeTab === 'director' ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-bold tracking-wider text-pink-400 uppercase">
                      Visual Direction
                    </h3>
                    <p className="mt-1 text-slate-200">{pitch.pitchDeck.director.visualStyle}</p>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold tracking-wider text-pink-400 uppercase">
                      Pacing &amp; Rhythm
                    </h3>
                    <p className="mt-1 text-slate-300">{pitch.pitchDeck.director.pacing}</p>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold tracking-wider text-pink-400 uppercase">
                      Reference DNA
                    </h3>
                    <p className="mt-1 rounded-xl border border-pink-500/25 bg-pink-500/5 p-3 text-xs font-medium text-pink-100">
                      {pitch.pitchDeck.director.referenceVibe}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {pitch.pitchDeck.director.toneKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full border border-pink-500/30 bg-pink-500/10 px-3 py-1 text-xs font-semibold text-pink-200"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {activeTab === 'cinematographer' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                      <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        Aspect Ratio
                      </span>
                      <p className="mt-1 font-mono text-xs font-bold text-slate-100">
                        {pitch.pitchDeck.cinematographer.aspectRatio}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                      <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        Primary Glass
                      </span>
                      <p className="mt-1 text-xs font-bold text-slate-100">
                        {pitch.pitchDeck.cinematographer.primaryLens}
                      </p>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                      Color Script Palette
                    </span>
                    <div className="mt-2 flex items-center gap-2">
                      {pitch.pitchDeck.cinematographer.colorPalette.map((hex) => (
                        <div key={hex} className="flex flex-col items-center gap-1">
                          <span
                            className="h-8 w-10 rounded-lg border border-slate-700"
                            style={{ backgroundColor: hex }}
                          />
                          <span className="font-mono text-[10px] text-slate-400">{hex}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                      Shot List
                    </span>
                    {pitch.pitchDeck.cinematographer.shotList.map((item) => (
                      <div
                        key={item.shot}
                        className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between font-bold text-slate-100">
                          <span>{item.shot}</span>
                          <span className="text-indigo-300">{item.movement}</span>
                        </div>
                        <p className="mt-1 text-slate-400">{item.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {activeTab === 'teaser' ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3.5">
                    <span className="text-[10px] font-bold tracking-wider text-amber-300 uppercase">
                      Spoken Voiceover Cut ({pitch.pitchDeck.teaser.durationSec}s)
                    </span>
                    <p className="mt-1.5 text-sm leading-relaxed italic text-amber-100">
                      "{pitch.pitchDeck.teaser.voiceoverScript}"
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                    <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Score &amp; Sound Cue
                    </span>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {pitch.pitchDeck.teaser.musicCue}
                    </p>
                  </div>
                </div>
              ) : null}

              {activeTab === 'comments' ? (
                <div className="space-y-3">
                  {pitch.comments.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      No director notes yet — be the first to comment on this pitch!
                    </p>
                  ) : (
                    pitch.comments.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-indigo-300">@{c.handle}</span>
                          <span className="text-[10px] text-slate-500">{c.timestamp}</span>
                        </div>
                        <p className="mt-1 text-slate-300">{c.text}</p>
                      </div>
                    ))
                  )}

                  <form onSubmit={handleSubmitComment} className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Write director feedback..."
                      className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!commentText.trim()}
                      className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-40"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              ) : null}
            </div>

            {/* Footer Action Strip */}
            <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/90 px-4 py-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onToggleLike(pitch.id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                    isLiked ? 'text-pink-400' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isLiked ? 'fill-pink-400' : ''}`} />
                  {pitch.likes}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(pitch.id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                    isSaved ? 'text-indigo-400' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-indigo-400' : ''}`} />
                  {isSaved ? 'Saved' : 'Save'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRemixPitch(pitch);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/40 bg-purple-500/15 px-3 py-1.5 text-xs font-bold text-purple-200 hover:bg-purple-500/25"
              >
                <GitFork className="h-3.5 w-3.5" />
                Remix in Studio
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </ModalDialog>
  );
}
