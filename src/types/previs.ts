export type NavTab = 'feed' | 'tournaments' | 'explore' | 'studio' | 'profile';

export type AgentKey = 'writer' | 'clearance' | 'director' | 'cinematographer' | 'teaser';

export type RegionCode = 'NA' | 'APAC' | 'EU' | 'LATAM';

export type RegionFilter = 'ALL' | RegionCode;

export interface RegionMeta {
  code: RegionCode;
  name: string;
  shortName: string;
  hubCities: string;
  badgeClass: string;
}

export interface StoryboardFrame {
  id: string;
  imageUrl: string;
  shotLabel: string;
  cameraSpec: string;
  lighting: string;
  caption: string;
  voiceoverLine: string;
  /** Subtle focal framing variation so multi-frame storyboards feel distinct */
  focalClass?: string;
}

export interface PitchDeck {
  writer: {
    logline: string;
    treatment: string;
    sampleScene: string;
  };
  clearance: {
    status: 'Cleared' | 'Advisory';
    originalityScore: number;
    notes: string[];
  };
  director: {
    visualStyle: string;
    pacing: string;
    toneKeywords: string[];
    referenceVibe: string;
  };
  cinematographer: {
    aspectRatio: string;
    primaryLens: string;
    colorPalette: string[];
    shotList: { shot: string; movement: string; note: string }[];
  };
  teaser: {
    durationSec: number;
    voiceoverScript: string;
    musicCue: string;
  };
}

export interface PitchComment {
  id: string;
  handle: string;
  text: string;
  timestamp: string;
}

export interface PitchPost {
  id: string;
  title: string;
  logline: string;
  creatorHandle: string;
  creatorName: string;
  creatorBadge: string;
  creatorAvatarGradient: string;
  region: RegionCode;
  city: string;
  genre: string;
  createdAtLabel: string;
  createdAtMs: number;
  tournamentId?: string;
  frames: StoryboardFrame[];
  pitchDeck: PitchDeck;
  likes: number;
  votes: number;
  comments: PitchComment[];
  remixedFromTitle?: string;
  aiAgentTimeSec: number;
}

export interface Tournament {
  id: string;
  region: RegionCode;
  title: string;
  shortTitle: string;
  themeTag: string;
  subtitle: string;
  hubCities: string;
  brief: string;
  prize: string;
  status: 'live' | 'upcoming' | 'ended';
  endsAtIso: string;
  coverImage: string;
  rules: string[];
  accentBadgeClass: string;
}

export interface CreatorProfile {
  handle: string;
  name: string;
  bio: string;
  badge: string;
  region: RegionCode;
  city: string;
  avatarGradient: string;
  avatarUrl?: string;
  email?: string;
  authProvider?: 'google' | 'email';
  followers: number;
  following: number;
  animationCredits: number;
  verified?: boolean;
}

export interface UserState {
  signedIn: boolean;
  currentUser: CreatorProfile;
  likedPitchIds: string[];
  savedPitchIds: string[];
  votedPitchIds: string[];
  followedHandles: string[];
  viewedStoryIds: string[];
}
