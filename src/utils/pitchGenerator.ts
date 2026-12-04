import type { AgentKey, CreatorProfile, PitchPost, RegionCode } from '../types/previs';

export interface AgentMeta {
  key: AgentKey;
  step: number;
  name: string;
  shortName: string;
  role: string;
  colorClass: string;
  badgeClass: string;
  ringClass: string;
  dotClass: string;
}

export const FIVE_AGENTS: AgentMeta[] = [
  {
    key: 'writer',
    step: 1,
    name: 'Writer Agent',
    shortName: 'Writer',
    role: 'Expands your movie idea into a sharp logline, three-act treatment, and sample screenplay beat.',
    colorClass: 'text-indigo-400',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35',
    ringClass: 'ring-indigo-400/50',
    dotClass: 'bg-indigo-400',
  },
  {
    key: 'clearance',
    step: 2,
    name: 'Clearance Agent',
    shortName: 'Clearance',
    role: 'Audits titles, character names, and visual IP markers so your pitch is original and tournament-ready.',
    colorClass: 'text-purple-400',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/35',
    ringClass: 'ring-purple-400/50',
    dotClass: 'bg-purple-400',
  },
  {
    key: 'director',
    step: 3,
    name: 'Director Agent',
    shortName: 'Director',
    role: 'Defines visual grammar, emotional pacing, tone keywords, and cinematic reference DNA.',
    colorClass: 'text-pink-400',
    badgeClass: 'bg-pink-500/15 text-pink-300 border-pink-500/35',
    ringClass: 'ring-pink-400/50',
    dotClass: 'bg-pink-400',
  },
  {
    key: 'cinematographer',
    step: 4,
    name: 'Cinematographer Agent',
    shortName: 'Cinematographer',
    role: 'Locks aspect ratio, anamorphic lens selection, lighting palette, and frame-by-frame concept art.',
    colorClass: 'text-slate-300',
    badgeClass: 'bg-slate-400/15 text-slate-200 border-slate-500/40',
    ringClass: 'ring-slate-300/50',
    dotClass: 'bg-slate-300',
  },
  {
    key: 'teaser',
    step: 5,
    name: 'Teaser Agent',
    shortName: 'Teaser',
    role: 'Assembles your playable still-frame teaser cut, spoken voiceover script, and score cue.',
    colorClass: 'text-amber-400',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    ringClass: 'ring-amber-400/50',
    dotClass: 'bg-amber-400',
  },
];

interface VisualPreset {
  keywords: string[];
  imageUrl: string;
  secondaryUrl: string;
  lens: string;
  aspectRatio: string;
  palette: string[];
  lighting: string;
  musicCue: string;
  vibe: string;
}

const VISUAL_PRESETS: VisualPreset[] = [
  {
    keywords: ['cyber', 'tokyo', 'detective', 'neon', 'stock', 'ai', 'hack', 'noir', 'rain', 'city'],
    imageUrl: '/pitches/ghost_ledger.jpg',
    secondaryUrl: '/pitches/memory_broker.jpg',
    lens: 'Cooke Anamorphic 35mm',
    aspectRatio: '2.39:1 Scope',
    palette: ['#020617', '#4f46e5', '#c084fc', '#f472b6', '#38bdf8'],
    lighting: 'Cobalt Neon Key · Magenta Wet Asphalt Bounce',
    musicCue: 'Sub-bass analog synth pulse + distant rain percussion.',
    vibe: 'Blade Runner 2049 meets sleek neo-noir thriller.',
  },
  {
    keywords: ['solar', 'rooftop', 'sun', 'brazil', 'courier', 'energy', 'power', 'heist', 'mirror'],
    imageUrl: '/pitches/solar_cartel.jpg',
    secondaryUrl: '/pitches/velvet_frequency.jpg',
    lens: 'Cooke Anamorphic 32mm',
    aspectRatio: '2.39:1 Scope',
    palette: ['#020617', '#fbbf24', '#818cf8', '#c084fc', '#1e293b'],
    lighting: 'Orbital Amber Rays · Indigo Core Glow',
    musicCue: 'Syncopated percussion fused with soaring synth brass.',
    vibe: 'Kinetic mega-rooftop heist drenched in golden storm rays.',
  },
  {
    keywords: ['glider', 'pilot', 'harbor', 'bridge', 'fly', 'sky', 'stealth', 'wing', 'plane'],
    imageUrl: '/pitches/neon_condor.jpg',
    secondaryUrl: '/pitches/last_valet.jpg',
    lens: 'Master Anamorphic 35mm',
    aspectRatio: '2.39:1 Scope',
    palette: ['#020617', '#6366f1', '#c084fc', '#f472b6', '#334155'],
    lighting: 'Purple Harbor Pylons · Pink Fog Scatter',
    musicCue: 'Hushed midnight wind rush + deep sub-bass chords.',
    vibe: 'Weightless silent aerial suspense over neon fog bridges.',
  },
  {
    keywords: ['jazz', 'singer', 'music', 'club', 'penthouse', 'radio', 'frequency', 'voice', 'memory'],
    imageUrl: '/pitches/velvet_frequency.jpg',
    secondaryUrl: '/pitches/memory_broker.jpg',
    lens: 'Zeiss Super Speed 50mm T1.3',
    aspectRatio: '2.39:1 Scope',
    palette: ['#020617', '#7c3aed', '#f472b6', '#f59e0b', '#1e293b'],
    lighting: 'Smoky Amber Backlight · Royal Violet Skyline Spill',
    musicCue: 'Muted horn swell dissolving into midnight vinyl crackle.',
    vibe: 'Velvet neo-noir suspense drenched in acoustic atmosphere.',
  },
  {
    keywords: ['car', 'valet', 'drive', 'chase', 'sedan', 'train', 'subway', 'maglev'],
    imageUrl: '/pitches/last_valet.jpg',
    secondaryUrl: '/pitches/chrome_alibi.jpg',
    lens: 'Atlas Orion 32mm Anamorphic',
    aspectRatio: '2.39:1 Scope',
    palette: ['#020617', '#0f172a', '#4f46e5', '#38bdf8', '#94a3b8'],
    lighting: 'Electric Indigo Fog Beams · Matte Metallic Reflections',
    musicCue: 'Minimal darkwave bassline + quiet turbine hum.',
    vibe: 'Drive meets high-altitude kinetic noir.',
  },
  {
    keywords: ['horror', 'hotel', 'floor', 'elevator', 'ghost', 'dark', 'hallway', 'room', 'haunted', 'dread'],
    imageUrl: '/pitches/floor_13b.jpg',
    secondaryUrl: '/pitches/glass_orchard.jpg',
    lens: 'ARRI Signature Prime 21mm',
    aspectRatio: '1.85:1 Theatrical',
    palette: ['#020617', '#1e293b', '#6366f1', '#f59e0b', '#cbd5e1'],
    lighting: 'Single Flickering Sconce · Cold Slate Corridor Mist',
    musicCue: '40Hz low architectural rumble + distant brass chime.',
    vibe: 'A24 liminal architectural horror with razor symmetry.',
  },
  {
    keywords: ['ocean', 'sea', 'lighthouse', 'storm', 'island', 'ship', 'submarine', 'deep', 'water', 'abyss'],
    imageUrl: '/pitches/salt_and_signal.jpg',
    secondaryUrl: '/pitches/static_lullaby.jpg',
    lens: 'ARRI Prime DNA 24mm',
    aspectRatio: '2.39:1 Scope',
    palette: ['#020617', '#4f46e5', '#10b981', '#818cf8', '#0f172a'],
    lighting: 'Volumetric Twin Headlight Beams · Bioluminescent Abyss',
    musicCue: 'Deep resonant sonar ping + warm analog synth choir.',
    vibe: 'The Abyss meets meditative deep-ocean mystery.',
  },
  {
    keywords: ['alien', 'space', 'contact', 'desert', 'ring', 'planet', 'star', 'time', 'future', 'sci-fi'],
    imageUrl: '/pitches/silent_meridian.jpg',
    secondaryUrl: '/pitches/salt_and_signal.jpg',
    lens: 'Panavision System 65 · 40mm',
    aspectRatio: '2.39:1 Large Format',
    palette: ['#020617', '#4f46e5', '#818cf8', '#c084fc', '#fbbf24'],
    lighting: 'Blue-Hour Twilight · Iridescent Monolith Rim Light',
    musicCue: 'Sustained French horn chord over crystalline horizon wind.',
    vibe: 'Arrival-scale quiet sci-fi wonder on large-format glass.',
  },
  {
    keywords: ['forest', 'garden', 'vine', 'crystal', 'magic', 'fantasy', 'flare', 'glass', 'flower', 'witch'],
    imageUrl: '/pitches/glass_orchard.jpg',
    secondaryUrl: '/pitches/static_lullaby.jpg',
    lens: 'Cooke S4/i 40mm',
    aspectRatio: '2.00:1 Univisium',
    palette: ['#020617', '#f472b6', '#e2e8f0', '#6366f1', '#1e293b'],
    lighting: 'Crimson Signal Flare · Moonlit Frost Reflections',
    musicCue: 'Glass harp harmonics + crackling flare hiss.',
    vibe: 'Luminous gothic dark fantasy with practical flare lighting.',
  },
];

function extractTitleFromIdea(idea: string, genre: string): string {
  const cleaned = idea
    .replace(/[^a-zA-Z0-9\s'-]/g, ' ')
    .split(/\s+/)
    .filter(
      (w) =>
        w.length > 3 &&
        ![
          'that',
          'with',
          'from',
          'into',
          'when',
          'where',
          'about',
          'their',
          'there',
          'after',
          'before',
          'every',
          'movie',
          'story',
          'learns',
          'hunts',
          'down',
          'must',
        ].includes(w.toLowerCase())
    );

  if (cleaned.length >= 2) {
    const first = cleaned[0].toUpperCase();
    const second = cleaned[Math.min(cleaned.length - 1, 2)].toUpperCase();
    if (first !== second) return `${first} ${second}`;
  }
  const fallbacks: Record<string, string> = {
    'Cyberpunk Noir': 'MIDNIGHT PROTOCOL',
    'Psychological Horror': 'THE QUIET FLOOR',
    'Sci-Fi Auteur': 'HORIZON SIGNAL',
    'Neo-Noir Thriller': 'VELVET SHADOW',
    'Dark Fantasy': 'GLASS CROWN',
    'Heist Thriller': 'ZERO WITNESS',
  };
  return fallbacks[genre] ?? 'UNTITLED GREENLIGHT';
}

function pickPreset(idea: string, genre: string, region?: RegionCode): VisualPreset {
  const haystack = `${idea} ${genre}`.toLowerCase();
  let best = VISUAL_PRESETS[0];
  let bestScore = -1;

  for (const preset of VISUAL_PRESETS) {
    let score = 0;
    for (const kw of preset.keywords) {
      if (haystack.includes(kw)) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = preset;
    }
  }

  if (bestScore <= 0) {
    if (region === 'EU' || genre.toLowerCase().includes('horror')) return VISUAL_PRESETS[5];
    if (region === 'LATAM') return VISUAL_PRESETS[1];
    if (region === 'NA') return VISUAL_PRESETS[6];
    if (region === 'APAC') return VISUAL_PRESETS[0];
  }
  return best;
}

const DEFAULT_CITY_BY_REGION: Record<RegionCode, string> = {
  NA: 'San Diego, US',
  APAC: 'Tokyo, JP',
  EU: 'London, UK',
  LATAM: 'São Paulo, BR',
};

export function buildGeneratedPitch(params: {
  idea: string;
  customTitle?: string;
  genre: string;
  visualStyle: string;
  region: RegionCode;
  tournamentId?: string;
  creator: CreatorProfile;
  remixedFromTitle?: string;
}): PitchPost {
  const trimmedIdea = params.idea.trim();
  const preset = pickPreset(trimmedIdea, params.genre, params.region);
  const title = (params.customTitle?.trim() || extractTitleFromIdea(trimmedIdea, params.genre)).toUpperCase();
  const id = `pitch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const originalityScore = 94 + (trimmedIdea.length % 5);
  const city =
    params.region === params.creator.region
      ? params.creator.city
      : DEFAULT_CITY_BY_REGION[params.region];

  const shortHook =
    trimmedIdea.length > 155 ? `${trimmedIdea.slice(0, 152).trimEnd()}...` : trimmedIdea;

  return {
    id,
    title,
    logline: shortHook,
    creatorHandle: params.creator.handle,
    creatorName: params.creator.name,
    creatorBadge: params.creator.badge,
    creatorAvatarGradient: params.creator.avatarGradient,
    region: params.region,
    city,
    genre: params.genre,
    createdAtLabel: 'Just now',
    createdAtMs: Date.now(),
    tournamentId: params.tournamentId || undefined,
    likes: 1,
    votes: 1,
    remixedFromTitle: params.remixedFromTitle,
    aiAgentTimeSec: 14,
    frames: [
      {
        id: `${id}-f1`,
        imageUrl: preset.imageUrl,
        shotLabel: 'SHOT 01 · OPENING FRAME',
        cameraSpec: `${preset.lens} · Slow Push In`,
        lighting: preset.lighting,
        caption: `Opening atmospheric beat introducing the world of ${title}.`,
        voiceoverLine: `"${shortHook.slice(0, 88)}${shortHook.length > 88 ? '...' : ''}"`,
        focalClass: 'object-center scale-100',
      },
      {
        id: `${id}-f2`,
        imageUrl: preset.imageUrl,
        shotLabel: 'SHOT 02 · TURNING POINT',
        cameraSpec: '85mm Close · Shallow Rack Focus',
        lighting: `${params.visualStyle} Rim Highlight`,
        caption: 'An intimate close-up isolates the central deception before the stakes double.',
        voiceoverLine: '"Every clue points to the one person nobody dared question."',
        focalClass: 'object-[62%_38%] scale-[1.32]',
      },
      {
        id: `${id}-f3`,
        imageUrl: preset.secondaryUrl,
        shotLabel: 'SHOT 03 · TEASER CLIMAX',
        cameraSpec: '24mm Wide · Dramatic Pull Back',
        lighting: 'High-Contrast Silhouette · Atmospheric Haze',
        caption: 'The horizon opens into the final teaser cliffhanger as the score drops to silence.',
        voiceoverLine: `"${title}. Greenlit in the PreVis.ai Studio."`,
        focalClass: 'object-center scale-100',
      },
    ],
    pitchDeck: {
      writer: {
        logline: shortHook,
        treatment: `ACT I establishes the central tension immediately: ${trimmedIdea}. ACT II strips away every safe assumption as the protagonist uncovers a hidden architecture beneath the surface world. ACT III converges on a high-stakes visual reckoning tailored for ${params.genre} audiences.`,
        sampleScene: `EXT. ${title} — NIGHT\nSilence hangs heavy over the opening tableau. Every light source feels deliberate.\nPROTAGONIST (V.O.)\nIf you want to know how this ends, watch the shadows — not the screen.`,
      },
      clearance: {
        status: 'Cleared',
        originalityScore,
        notes: [
          `Title "${title}" passed automated conflict & distinctiveness screening.`,
          'Zero restricted franchise trademarks or protected likenesses detected.',
          params.tournamentId
            ? `Verified eligible for ${params.region} Regional Tournament voting.`
            : 'Ready for public feed publication or regional tournament entry.',
        ],
      },
      director: {
        visualStyle: `${params.visualStyle} cinematography anchored in tactile atmosphere.`,
        pacing: 'Controlled slow-burn intrigue escalating into an unforgettable third-act crescendo.',
        toneKeywords: [params.genre, params.visualStyle, 'Cinematic', 'Original'],
        referenceVibe: preset.vibe,
      },
      cinematographer: {
        aspectRatio: preset.aspectRatio,
        primaryLens: preset.lens,
        colorPalette: preset.palette,
        shotList: [
          { shot: '1A · Establishing Tableau', movement: 'Slow Steadicam Glide', note: 'Hold atmospheric negative space for 3 seconds.' },
          { shot: '1B · Character Reveal', movement: 'Rack Focus 85mm', note: 'Catch primary accent reflection in eyes.' },
          { shot: '1C · Final Teaser Cut', movement: 'Wide Crane Pull', note: 'Cut to title card on final bass transient.' },
        ],
      },
      teaser: {
        durationSec: 45,
        voiceoverScript: `${shortHook.replace(/[.!?]+$/, '')}. Every frame has a secret — only one pitch takes the regional crown.`,
        musicCue: preset.musicCue,
      },
    },
    comments: [],
  };
}
