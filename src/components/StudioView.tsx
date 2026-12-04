import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Film,
  GitFork,
  Globe,
  Loader2,
  Rocket,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type { CreatorProfile, PitchPost, RegionCode, Tournament } from '../types/previs';
import { FIVE_AGENTS, buildGeneratedPitch } from '../utils/pitchGenerator';

interface StudioViewProps {
  tournaments: Tournament[];
  defaultTournamentId?: string;
  defaultRegion?: RegionCode;
  remixSource?: PitchPost | null;
  currentUser: CreatorProfile;
  onClearRemix: () => void;
  onPublishPitch: (pitch: PitchPost) => void;
}

const GENRES = [
  'Cyberpunk Noir',
  'Psychological Horror',
  'Sci-Fi Auteur',
  'Neo-Noir Thriller',
  'Dark Fantasy',
  'Heist Thriller',
];

const VISUAL_STYLES = [
  '35mm Anamorphic Neon',
  'A24 Liminal Dread',
  '65mm Blue-Hour Scope',
  'Smoky Jazz Chiaroscuro',
  'Abyssal Bioluminescence',
];

const STARTER_PROMPTS = [
  'A cybernetic detective in Neo-Tokyo hunts down a rogue AI that has learned to manipulate the stock market...',
  'An overnight subway dispatcher hears a train arrive on a platform bricked shut in 1968 — and its doors open.',
  'Two deep-sea cable divers discover an underwater spire translating Earth’s deleted radio broadcasts into light.',
];

export function StudioView({
  tournaments,
  defaultTournamentId,
  defaultRegion,
  remixSource,
  currentUser,
  onClearRemix,
  onPublishPitch,
}: StudioViewProps) {
  const [idea, setIdea] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [genre, setGenre] = useState('Cyberpunk Noir');
  const [visualStyle, setVisualStyle] = useState(VISUAL_STYLES[0]);
  const [tournamentId, setTournamentId] = useState<string>(defaultTournamentId ?? tournaments[0]?.id ?? '');
  const [region, setRegion] = useState<RegionCode>(defaultRegion ?? currentUser.region);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeAgentIndex, setActiveAgentIndex] = useState(-1);
  const [draftPitch, setDraftPitch] = useState<PitchPost | null>(null);

  useEffect(() => {
    if (defaultTournamentId) {
      setTournamentId(defaultTournamentId);
    }
  }, [defaultTournamentId]);

  useEffect(() => {
    if (defaultRegion) {
      setRegion(defaultRegion);
    }
  }, [defaultRegion]);

  useEffect(() => {
    if (remixSource) {
      setIdea(remixSource.logline);
      setCustomTitle(`${remixSource.title} // REMIX`);
      setGenre(GENRES.includes(remixSource.genre) ? remixSource.genre : 'Cyberpunk Noir');
      setRegion(remixSource.region);
      if (remixSource.tournamentId) {
        setTournamentId(remixSource.tournamentId);
      }
      setDraftPitch(null);
    }
  }, [remixSource]);

  const handleGreenlight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim() || isGenerating) return;

    setDraftPitch(null);
    setIsGenerating(true);
    setActiveAgentIndex(0);

    // Choreographed 5-agent sequence mirroring PreVis.ai's multi-agent studio pipeline
    FIVE_AGENTS.forEach((_, idx) => {
      window.setTimeout(() => {
        setActiveAgentIndex(idx);
      }, idx * 420);
    });

    window.setTimeout(() => {
      const matchedTournament = tournaments.find((t) => t.id === tournamentId);
      const effectiveRegion = matchedTournament?.region ?? region;
      const generated = buildGeneratedPitch({
        idea,
        customTitle,
        genre,
        visualStyle,
        region: effectiveRegion,
        tournamentId: tournamentId || undefined,
        creator: currentUser,
        remixedFromTitle: remixSource?.title,
      });
      setDraftPitch(generated);
      setIsGenerating(false);
      setActiveAgentIndex(FIVE_AGENTS.length);
    }, FIVE_AGENTS.length * 420 + 280);
  };

  const handlePublish = () => {
    if (!draftPitch) return;
    onPublishPitch(draftPitch);
    setIdea('');
    setCustomTitle('');
    setDraftPitch(null);
    setActiveAgentIndex(-1);
    onClearRemix();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Authentic previstt.com Hero Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center gap-2.5">
          <Film className="h-8 w-8 text-indigo-400 sm:h-10 sm:w-10" />
          <h1 className="previs-gradient-text text-3xl font-extrabold tracking-tight sm:text-5xl">
            AI Cinematic Pitch Generator
          </h1>
        </div>
        <p className="mt-2 text-sm text-slate-400 sm:text-base">
          PreVis.ai — The Multi-Agent Cinematic Studio · Publish straight to Feed &amp; Community Tournaments
        </p>
      </div>

      {/* Remix Context Banner */}
      {remixSource ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-purple-500/40 bg-purple-500/10 px-4 py-3 text-xs text-purple-200">
          <span className="inline-flex items-center gap-2 font-semibold">
            <GitFork className="h-4 w-4 text-purple-400" />
            Remixing <strong>{remixSource.title}</strong> by @{remixSource.creatorHandle} — tweak the premise or style below!
          </span>
          <button
            type="button"
            onClick={onClearRemix}
            className="rounded-lg border border-purple-400/40 px-2 py-1 text-[11px] font-bold text-purple-200 hover:bg-purple-500/20"
          >
            Clear
          </button>
        </div>
      ) : null}

      {/* Core PreVis.ai "What's your movie idea?" Card */}
      <form
        onSubmit={handleGreenlight}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-100 sm:text-2xl">
            What&apos;s your movie idea?
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/35 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Free Still-Frame Teaser Included
          </span>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Turn any rough movie idea into a full cinematic pitch in seconds. Our 5-agent pipeline —
          <span className="text-indigo-400"> Writer</span>,{' '}
          <span className="text-purple-400">Clearance</span>,{' '}
          <span className="text-pink-400">Director</span>,{' '}
          <span className="text-slate-300">Cinematographer</span>, and{' '}
          <span className="text-amber-400">Teaser</span> — turns your concept into a votable social pitch deck.
        </p>

        {/* Quick starter chips */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {STARTER_PROMPTS.map((prompt, i) => (
            <button
              key={prompt}
              type="button"
              onClick={() => setIdea(prompt)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/90 px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:border-indigo-500/40 hover:text-indigo-200"
            >
              <Wand2 className="h-3 w-3 text-indigo-400" />
              Try Prompt #{i + 1}
            </button>
          ))}
        </div>

        {/* Main Movie Idea Textarea */}
        <div className="mt-4">
          <label htmlFor="movie-idea" className="sr-only">
            Movie Idea
          </label>
          <textarea
            id="movie-idea"
            rows={4}
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="A cybernetic detective in Neo-Tokyo hunts down a rogue AI that has learned to manipulate the stock market..."
            className="w-full resize-none rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        {/* Title + Tournament Entry Selector */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="pitch-title"
              className="mb-1.5 block text-xs font-semibold text-slate-400"
            >
              Working Title (optional)
            </label>
            <input
              id="pitch-title"
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Auto-generated if left blank"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="tournament-select"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-400"
            >
              <Globe className="h-3.5 w-3.5 text-amber-400" />
              Enter Regional Tournament
            </label>
            <select
              id="tournament-select"
              value={tournamentId}
              onChange={(e) => {
                const nextId = e.target.value;
                setTournamentId(nextId);
                const found = tournaments.find((t) => t.id === nextId);
                if (found) setRegion(found.region);
              }}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40 focus:outline-none"
            >
              <option value="">Feed Only (No Regional Tournament)</option>
              {tournaments.map((t) => (
                <option key={t.id} value={t.id}>
                  🏆 {t.title} ({t.region})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Genre & Visual Look Pills */}
        <div className="mt-4 space-y-3">
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-400">Genre</span>
            <div className="flex flex-wrap gap-1.5">
              {GENRES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenre(g)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    genre === g
                      ? 'border-indigo-400 bg-indigo-500/20 text-indigo-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-400">
              Cinematography Look
            </span>
            <div className="flex flex-wrap gap-1.5">
              {VISUAL_STYLES.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setVisualStyle(style)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    visualStyle === style
                      ? 'border-pink-400/60 bg-pink-500/15 text-pink-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Signature Greenlight Project Button */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Powered by 5-Agent Cinematic Orchestration
          </span>
          <button
            type="submit"
            disabled={!idea.trim() || isGenerating}
            className="previs-cta-glow inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Running 5-Agent Pipeline...
              </>
            ) : (
              <>
                <Film className="h-4 w-4" />
                Greenlight Project
              </>
            )}
          </button>
        </div>
      </form>

      {/* Live 5-Agent Pipeline Progress */}
      {isGenerating || draftPitch ? (
        <section className="previs-view-enter rounded-2xl border border-indigo-500/35 bg-slate-900 p-5 shadow-2xl">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold tracking-wide text-slate-100 uppercase">
              Multi-Agent Studio Pipeline
            </h3>
            <span className="font-mono text-xs text-indigo-300 tabular-nums">
              {isGenerating
                ? `Stage ${Math.min(activeAgentIndex + 1, 5)} / 5`
                : '5 / 5 Complete ✓'}
            </span>
          </div>

          {/* Smooth Animated Horizontal Progress Track */}
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-400 to-pink-400 shadow-[0_0_12px_rgba(192,132,252,0.7)] transition-all duration-500 ease-out"
              style={{
                width: `${draftPitch ? 100 : Math.max(10, ((activeAgentIndex + 1) / FIVE_AGENTS.length) * 100)}%`,
              }}
            />
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-5">
            {FIVE_AGENTS.map((agent, idx) => {
              const done = activeAgentIndex > idx || Boolean(draftPitch);
              const running = isGenerating && activeAgentIndex === idx;
              return (
                <div
                  key={agent.key}
                  className={`rounded-xl border p-2.5 transition-all duration-300 ${
                    done
                      ? `${agent.badgeClass}`
                      : running
                        ? 'previs-agent-running scale-[1.03] border-indigo-400 bg-indigo-500/15 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold">0{agent.step}</span>
                    {done ? (
                      <CheckCircle2 className="previs-check-pop h-3.5 w-3.5 text-emerald-400" />
                    ) : running ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-300" />
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs font-bold">{agent.shortName}</p>
                </div>
              );
            })}
          </div>

          {/* Generated Draft Preview & Publish */}
          {draftPitch ? (
            <div className="previs-draft-reveal mt-5 overflow-hidden rounded-2xl border border-indigo-500/35 bg-slate-950 shadow-[0_0_32px_rgba(79,70,229,0.2)]">
              <div className="grid gap-4 p-4 sm:grid-cols-[220px_1fr]">
                <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-slate-800 sm:aspect-[4/3]">
                  <img
                    src={draftPitch.frames[0].imageUrl}
                    alt={draftPitch.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2 rounded-md bg-slate-950/85 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                    {draftPitch.frames.length} Concept Frames Ready
                  </span>
                </div>

                <div className="flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-lg font-extrabold text-white">{draftPitch.title}</h4>
                      <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        {draftPitch.pitchDeck.clearance.originalityScore}% Cleared
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {draftPitch.logline}
                    </p>
                    <p className="mt-2 text-[11px] italic text-amber-200">
                      Teaser VO: &ldquo;{draftPitch.pitchDeck.teaser.voiceoverScript}&rdquo;
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePublish}
                      className="previs-cta-glow inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
                    >
                      <Rocket className="h-4 w-4" />
                      {draftPitch.tournamentId
                        ? 'Publish to Feed & Enter Tournament'
                        : 'Publish to Community Feed'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraftPitch(null)}
                      className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
                    >
                      Edit Idea
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Signature PreVis.ai "How it works" 5-Agent Breakdown Card */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-100">How the 5-Agent Studio Works</h2>
        <ol className="mt-4 space-y-3">
          {FIVE_AGENTS.map((agent) => (
            <li
              key={agent.key}
              className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/70 p-3"
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${agent.badgeClass}`}
              >
                {agent.step}
              </span>
              <div>
                <p className={`text-sm font-bold ${agent.colorClass}`}>{agent.name}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{agent.role}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
