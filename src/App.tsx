import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clapperboard, Flame, Sparkles, Trophy } from 'lucide-react';
import { AboutModal, AuthModal, type GoogleProfilePayload } from './components/AuthAboutModals';
import { ExploreView } from './components/ExploreView';
import { FeedSidebar } from './components/FeedSidebar';
import { PitchCard } from './components/PitchCard';
import { PitchDeckModal } from './components/PitchDeckModal';
import { ProfileView } from './components/ProfileView';
import { SidebarNav } from './components/SidebarNav';
import { StoriesBar } from './components/StoriesBar';
import { StoryViewerModal } from './components/StoryViewerModal';
import { StudioView } from './components/StudioView';
import { TournamentsView } from './components/TournamentsView';
import {
  INITIAL_PITCHES,
  INITIAL_TOURNAMENTS,
  INITIAL_USER_STATE,
  SEED_CREATORS,
} from './data/seedData';
import type {
  CreatorProfile,
  NavTab,
  PitchPost,
  RegionCode,
  RegionFilter,
  UserState,
} from './types/previs';
import { withViewTransition } from './utils/viewTransition';

const STORAGE_PITCHES_KEY = 'previs_social_pitches_v2';
const STORAGE_USER_KEY = 'previs_social_user_v2';

type FeedFilter = 'for-you' | 'following' | 'tournaments';

function loadSavedPitches(): PitchPost[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_PITCHES_KEY);
    if (!raw) return INITIAL_PITCHES;
    const parsed = JSON.parse(raw) as PitchPost[];
    return Array.isArray(parsed) && parsed.length > 0 && Boolean(parsed[0].region)
      ? parsed
      : INITIAL_PITCHES;
  } catch {
    return INITIAL_PITCHES;
  }
}

function loadSavedUser(): UserState {
  try {
    const raw = window.localStorage.getItem(STORAGE_USER_KEY);
    if (!raw) return INITIAL_USER_STATE;
    const parsed = JSON.parse(raw) as UserState;
    return parsed?.currentUser?.handle && parsed.currentUser.region
      ? parsed
      : INITIAL_USER_STATE;
  } catch {
    return INITIAL_USER_STATE;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('feed');
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('for-you');
  const [pitches, setPitches] = useState<PitchPost[]>(loadSavedPitches);
  const [userState, setUserState] = useState<UserState>(loadSavedUser);

  const [selectedRegion, setSelectedRegion] = useState<RegionFilter>('ALL');
  const [studioDefaultTournamentId, setStudioDefaultTournamentId] = useState<string>(
    INITIAL_TOURNAMENTS[0].id
  );
  const [studioDefaultRegion, setStudioDefaultRegion] = useState<RegionCode>('NA');
  const [remixSource, setRemixSource] = useState<PitchPost | null>(null);

  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [viewingCreatorHandle, setViewingCreatorHandle] = useState<string | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'register'>('signin');
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PITCHES_KEY, JSON.stringify(pitches));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [pitches]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userState));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [userState]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout((showToast as unknown as { _t?: number })._t);
    (showToast as unknown as { _t?: number })._t = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const tournamentById = useMemo(
    () => new Map(INITIAL_TOURNAMENTS.map((t) => [t.id, t])),
    []
  );

  const creatorsByHandle = useMemo(() => {
    const map: Record<string, CreatorProfile> = {
      ...SEED_CREATORS,
      [userState.currentUser.handle]: userState.currentUser,
    };
    return map;
  }, [userState.currentUser]);

  const activeDeckPitch = useMemo(
    () => pitches.find((p) => p.id === activeDeckId) ?? null,
    [pitches, activeDeckId]
  );

  const storyPitches = useMemo(() => pitches.slice(0, 10), [pitches]);
  const activeStoryPitch = useMemo(
    () => storyPitches.find((p) => p.id === activeStoryId) ?? null,
    [storyPitches, activeStoryId]
  );

  const feedPitches = useMemo(() => {
    if (feedFilter === 'following') {
      return pitches.filter(
        (p) =>
          userState.followedHandles.includes(p.creatorHandle) ||
          p.creatorHandle === userState.currentUser.handle
      );
    }
    if (feedFilter === 'tournaments') {
      return pitches
        .filter((p) => Boolean(p.tournamentId))
        .sort((a, b) => b.votes - a.votes);
    }
    return pitches;
  }, [pitches, feedFilter, userState.followedHandles, userState.currentUser.handle]);

  // Interactive Social + Voting Actions
  const handleToggleLike = (pitchId: string) => {
    const alreadyLiked = userState.likedPitchIds.includes(pitchId);
    setUserState((prev) => ({
      ...prev,
      likedPitchIds: alreadyLiked
        ? prev.likedPitchIds.filter((id) => id !== pitchId)
        : [...prev.likedPitchIds, pitchId],
    }));
    setPitches((prev) =>
      prev.map((p) =>
        p.id === pitchId ? { ...p, likes: Math.max(0, p.likes + (alreadyLiked ? -1 : 1)) } : p
      )
    );
  };

  const handleToggleSave = (pitchId: string) => {
    const alreadySaved = userState.savedPitchIds.includes(pitchId);
    setUserState((prev) => ({
      ...prev,
      savedPitchIds: alreadySaved
        ? prev.savedPitchIds.filter((id) => id !== pitchId)
        : [...prev.savedPitchIds, pitchId],
    }));
    showToast(alreadySaved ? 'Removed from saved moodboards' : 'Saved pitch to moodboards');
  };

  const handleToggleVote = (pitchId: string) => {
    const pitch = pitches.find((p) => p.id === pitchId);
    const alreadyVoted = userState.votedPitchIds.includes(pitchId);
    setUserState((prev) => ({
      ...prev,
      votedPitchIds: alreadyVoted
        ? prev.votedPitchIds.filter((id) => id !== pitchId)
        : [...prev.votedPitchIds, pitchId],
    }));
    setPitches((prev) =>
      prev.map((p) =>
        p.id === pitchId ? { ...p, votes: Math.max(0, p.votes + (alreadyVoted ? -1 : 1)) } : p
      )
    );
    if (pitch) {
      showToast(
        alreadyVoted
          ? `Removed vote for ${pitch.title}`
          : `Voted for ${pitch.title} (${pitch.region} Regional)!`
      );
    }
  };

  const handleToggleFollow = (handle: string) => {
    const alreadyFollowing = userState.followedHandles.includes(handle);
    setUserState((prev) => ({
      ...prev,
      followedHandles: alreadyFollowing
        ? prev.followedHandles.filter((h) => h !== handle)
        : [...prev.followedHandles, handle],
    }));
    showToast(alreadyFollowing ? `Unfollowed @${handle}` : `Now following @${handle}`);
  };

  const handleAddComment = (pitchId: string, text: string) => {
    setPitches((prev) =>
      prev.map((p) =>
        p.id === pitchId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  handle: userState.currentUser.handle,
                  text,
                  timestamp: 'Just now',
                },
              ],
            }
          : p
      )
    );
  };

  const handleOpenStory = (pitchId: string) => {
    setActiveStoryId(pitchId);
    setUserState((prev) =>
      prev.viewedStoryIds.includes(pitchId)
        ? prev
        : { ...prev, viewedStoryIds: [...prev.viewedStoryIds, pitchId] }
    );
  };

  const handleStepStory = (delta: 1 | -1) => {
    if (!activeStoryId) return;
    const idx = storyPitches.findIndex((p) => p.id === activeStoryId);
    if (idx === -1) return;
    const nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < storyPitches.length) {
      handleOpenStory(storyPitches[nextIdx].id);
    } else {
      setActiveStoryId(null);
    }
  };

  const handleOpenTournament = (tournamentId: string) => {
    const t = tournamentById.get(tournamentId);
    withViewTransition(() => {
      setSelectedRegion(t?.region ?? 'ALL');
      setActiveTab('tournaments');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRegionalShorts = (region: RegionFilter) => {
    withViewTransition(() => {
      setSelectedRegion(region);
      setActiveTab('tournaments');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterTournament = (tournamentId: string, region: RegionCode) => {
    withViewTransition(() => {
      setStudioDefaultTournamentId(tournamentId);
      setStudioDefaultRegion(region);
      setRemixSource(null);
      setActiveTab('studio');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRemixPitch = (pitch: PitchPost) => {
    withViewTransition(() => {
      setRemixSource(pitch);
      setStudioDefaultRegion(pitch.region);
      if (pitch.tournamentId) {
        setStudioDefaultTournamentId(pitch.tournamentId);
      }
      setActiveTab('studio');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublishPitch = (newPitch: PitchPost) => {
    setPitches((prev) => [newPitch, ...prev]);
    setUserState((prev) => ({
      ...prev,
      likedPitchIds: [...prev.likedPitchIds, newPitch.id],
      votedPitchIds: newPitch.tournamentId
        ? [...prev.votedPitchIds, newPitch.id]
        : prev.votedPitchIds,
    }));

    if (newPitch.tournamentId) {
      withViewTransition(() => {
        setSelectedRegion(newPitch.region);
        setActiveTab('tournaments');
      });
      showToast(`"${newPitch.title}" is LIVE in ${newPitch.region} Tournament Shorts!`);
    } else {
      withViewTransition(() => {
        setActiveTab('feed');
      });
      showToast(`"${newPitch.title}" published to the PreVis.ai feed!`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCreator = (handle: string) => {
    withViewTransition(() => {
      setViewingCreatorHandle(handle);
      setActiveTab('profile');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectNav = (tab: NavTab) => {
    withViewTransition(() => {
      if (tab === 'profile') {
        setViewingCreatorHandle(null);
      }
      setActiveTab(tab);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = (handle: string, name: string, email?: string) => {
    setUserState((prev) => ({
      ...prev,
      signedIn: true,
      currentUser: {
        ...prev.currentUser,
        handle,
        name: name || prev.currentUser.name,
        email: email ?? prev.currentUser.email,
        authProvider: 'email',
      },
    }));
    showToast(`Signed in as @${handle}`);
  };

  const handleGoogleSignIn = (profile: GoogleProfilePayload) => {
    const cleanHandle = (profile.email.split('@')[0] || 'director')
      .replace(/[^a-zA-Z0-9_]/g, '_')
      .toLowerCase();
    setUserState((prev) => ({
      ...prev,
      signedIn: true,
      currentUser: {
        ...prev.currentUser,
        handle: cleanHandle,
        name: profile.name,
        email: profile.email,
        avatarUrl: profile.picture,
        authProvider: 'google',
        verified: true,
      },
    }));
    showToast(`Signed in with Google as ${profile.name}`);
  };

  const handleSignOut = () => {
    setUserState((prev) => ({ ...prev, signedIn: false }));
    showToast('Signed out of studio account');
  };

  const handleUpdateOwnProfile = (name: string, bio: string) => {
    setUserState((prev) => ({
      ...prev,
      currentUser: { ...prev.currentUser, name, bio },
    }));
    showToast('Studio profile updated');
  };

  const activeProfile: CreatorProfile =
    (viewingCreatorHandle && creatorsByHandle[viewingCreatorHandle]) || userState.currentUser;
  const isOwnProfile = activeProfile.handle === userState.currentUser.handle;

  const homeRegionTournament =
    INITIAL_TOURNAMENTS.find((t) => t.region === userState.currentUser.region) ??
    INITIAL_TOURNAMENTS[0];

  return (
    <div className="relative min-h-dvh bg-slate-950 text-slate-200">
      {/* Subtle Ambient Cinematic Aurora Orbs */}
      <div className="previs-ambient-bg" aria-hidden="true">
        <div className="previs-ambient-orb previs-ambient-orb-indigo" />
        <div className="previs-ambient-orb previs-ambient-orb-pink" />
      </div>

      <SidebarNav
        activeTab={activeTab}
        onSelectTab={handleSelectNav}
        liveTournamentCount={INITIAL_TOURNAMENTS.length}
        currentUser={userState.currentUser}
        signedIn={userState.signedIn}
        onOpenAuth={(mode) => {
          setAuthModalMode(mode);
          setAuthModalOpen(true);
        }}
        onOpenAbout={() => setAboutModalOpen(true)}
      />

      {/* Main Content Shell */}
      <main className="relative z-10 px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] sm:px-6 lg:ml-64 lg:px-8 lg:pt-6 lg:pb-10">
        {/* HOME FEED (Instagram-Style Visual Stream + Stories + Regional Tournament Widget) */}
        {activeTab === 'feed' ? (
          <div className="previs-view-enter mx-auto flex max-w-[1020px] items-start justify-center gap-7">
            <div className="w-full max-w-[630px] space-y-5">
              {/* Premiere Stories Ring Strip */}
              <StoriesBar
                pitches={storyPitches}
                tournaments={INITIAL_TOURNAMENTS}
                viewedStoryIds={userState.viewedStoryIds}
                onOpenStory={handleOpenStory}
                onOpenStudio={() => setActiveTab('studio')}
              />

              {/* Compact Regional Shorts Banner for Mobile / Medium screens */}
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-indigo-500/35 bg-gradient-to-r from-indigo-500/15 via-purple-500/10 to-pink-500/10 px-4 py-3 xl:hidden">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-indigo-200">
                    <Clapperboard className="h-3.5 w-3.5 text-amber-400" />
                    <span className="truncate">Regional Tournament Shorts · 4 Regions Live</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Swipe vertical pitch Shorts in NA, APAC, EU &amp; LATAM and vote!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenRegionalShorts('ALL')}
                  className="shrink-0 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  Watch Shorts
                </button>
              </div>

              {/* Feed Scope Switcher */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
                  {(
                    [
                      { id: 'for-you', label: 'For You', icon: Sparkles },
                      { id: 'tournaments', label: 'Regional Entries', icon: Trophy },
                      { id: 'following', label: 'Following', icon: Flame },
                    ] as { id: FeedFilter; label: string; icon: typeof Sparkles }[]
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = feedFilter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setFeedFilter(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
                <span className="hidden text-xs text-slate-500 sm:inline">
                  Double-tap any frame to like
                </span>
              </div>

              {/* Pitch Feed Stream */}
              <div className="space-y-6">
                {feedPitches.map((pitch, idx) => (
                  <PitchCard
                    key={pitch.id}
                    pitch={pitch}
                    tournament={
                      pitch.tournamentId ? tournamentById.get(pitch.tournamentId) : undefined
                    }
                    isLcp={idx === 0}
                    staggerIndex={idx}
                    isLiked={userState.likedPitchIds.includes(pitch.id)}
                    isSaved={userState.savedPitchIds.includes(pitch.id)}
                    isVoted={userState.votedPitchIds.includes(pitch.id)}
                    isFollowing={userState.followedHandles.includes(pitch.creatorHandle)}
                    isOwnPost={pitch.creatorHandle === userState.currentUser.handle}
                    onToggleLike={handleToggleLike}
                    onToggleSave={handleToggleSave}
                    onToggleVote={handleToggleVote}
                    onToggleFollow={handleToggleFollow}
                    onAddComment={handleAddComment}
                    onOpenDeck={(p) => setActiveDeckId(p.id)}
                    onOpenTournament={handleOpenTournament}
                    onOpenCreator={handleOpenCreator}
                    onRemixPitch={handleRemixPitch}
                  />
                ))}
              </div>
            </div>

            <FeedSidebar
              featuredTournament={homeRegionTournament}
              pitches={pitches}
              creators={Object.values(creatorsByHandle)}
              followedHandles={userState.followedHandles}
              currentHandle={userState.currentUser.handle}
              onToggleFollow={handleToggleFollow}
              onOpenRegionalShorts={handleOpenRegionalShorts}
              onOpenDeck={(p) => setActiveDeckId(p.id)}
              onOpenCreator={handleOpenCreator}
              onOpenAbout={() => setAboutModalOpen(true)}
            />
          </div>
        ) : null}

        {/* COMMUNITY TOURNAMENTS (Regional + Comfortable Shorts Viewing + Grid Toggle) */}
        {activeTab === 'tournaments' ? (
          <div className="previs-view-enter mx-auto max-w-6xl">
            <TournamentsView
              tournaments={INITIAL_TOURNAMENTS}
              selectedRegion={selectedRegion}
              onSelectRegion={(reg) => withViewTransition(() => setSelectedRegion(reg))}
              pitches={pitches}
              votedPitchIds={userState.votedPitchIds}
              likedPitchIds={userState.likedPitchIds}
              savedPitchIds={userState.savedPitchIds}
              followedHandles={userState.followedHandles}
              currentHandle={userState.currentUser.handle}
              onToggleVote={handleToggleVote}
              onToggleLike={handleToggleLike}
              onToggleSave={handleToggleSave}
              onToggleFollow={handleToggleFollow}
              onOpenDeck={(p) => setActiveDeckId(p.id)}
              onOpenCreator={handleOpenCreator}
              onRemixPitch={handleRemixPitch}
              onEnterTournament={handleEnterTournament}
            />
          </div>
        ) : null}

        {/* EXPLORE GRID */}
        {activeTab === 'explore' ? (
          <div className="previs-view-enter mx-auto max-w-5xl">
            <ExploreView
              pitches={pitches}
              tournaments={INITIAL_TOURNAMENTS}
              votedPitchIds={userState.votedPitchIds}
              onOpenDeck={(p) => setActiveDeckId(p.id)}
              onToggleVote={handleToggleVote}
            />
          </div>
        ) : null}

        {/* 5-AGENT GREENLIGHT STUDIO */}
        {activeTab === 'studio' ? (
          <div className="previs-view-enter">
            <StudioView
              tournaments={INITIAL_TOURNAMENTS}
              defaultTournamentId={studioDefaultTournamentId}
              defaultRegion={studioDefaultRegion}
              remixSource={remixSource}
              currentUser={userState.currentUser}
              onClearRemix={() => setRemixSource(null)}
              onPublishPitch={handlePublishPitch}
            />
          </div>
        ) : null}

        {/* DIRECTOR PROFILE */}
        {activeTab === 'profile' ? (
          <div className="previs-view-enter">
            <ProfileView
            profile={activeProfile}
            isOwnProfile={isOwnProfile}
            isFollowing={userState.followedHandles.includes(activeProfile.handle)}
            allPitches={pitches}
            savedPitchIds={userState.savedPitchIds}
            votedPitchIds={userState.votedPitchIds}
            onToggleFollow={handleToggleFollow}
            onBackToMyProfile={
              !isOwnProfile ? () => setViewingCreatorHandle(null) : undefined
            }
            onUpdateOwnProfile={handleUpdateOwnProfile}
            onOpenDeck={(p) => setActiveDeckId(p.id)}
            onOpenStudio={() => handleSelectNav('studio')}
          />
          </div>
        ) : null}
      </main>

      {/* Native <dialog> Modals */}
      <PitchDeckModal
        pitch={activeDeckPitch}
        tournament={
          activeDeckPitch?.tournamentId
            ? tournamentById.get(activeDeckPitch.tournamentId)
            : undefined
        }
        isLiked={activeDeckPitch ? userState.likedPitchIds.includes(activeDeckPitch.id) : false}
        isSaved={activeDeckPitch ? userState.savedPitchIds.includes(activeDeckPitch.id) : false}
        isVoted={activeDeckPitch ? userState.votedPitchIds.includes(activeDeckPitch.id) : false}
        onClose={() => setActiveDeckId(null)}
        onToggleLike={handleToggleLike}
        onToggleSave={handleToggleSave}
        onToggleVote={handleToggleVote}
        onAddComment={handleAddComment}
        onRemixPitch={handleRemixPitch}
        onOpenCreator={handleOpenCreator}
      />

      <StoryViewerModal
        pitch={activeStoryPitch}
        tournament={
          activeStoryPitch?.tournamentId
            ? tournamentById.get(activeStoryPitch.tournamentId)
            : undefined
        }
        isLiked={activeStoryPitch ? userState.likedPitchIds.includes(activeStoryPitch.id) : false}
        isVoted={activeStoryPitch ? userState.votedPitchIds.includes(activeStoryPitch.id) : false}
        onClose={() => setActiveStoryId(null)}
        onToggleLike={handleToggleLike}
        onToggleVote={handleToggleVote}
        onOpenFullDeck={(p) => setActiveDeckId(p.id)}
        onNextStory={() => handleStepStory(1)}
        onPrevStory={() => handleStepStory(-1)}
      />

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        signedIn={userState.signedIn}
        currentUser={userState.currentUser}
        onClose={() => setAuthModalOpen(false)}
        onSignIn={handleSignIn}
        onGoogleSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
      />

      <AboutModal open={aboutModalOpen} onClose={() => setAboutModalOpen(false)} />

      {/* Subtle Bottom-Right Toast Notification */}
      {toast ? (
        <div
          key={toast}
          role="status"
          aria-live="polite"
          className="previs-toast-enter fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] z-50 flex items-center gap-2 rounded-xl border border-indigo-500/50 bg-slate-900/95 px-4 py-2.5 text-xs font-semibold text-slate-100 shadow-[0_0_28px_rgba(79,70,229,0.38)] backdrop-blur-md lg:bottom-6"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toast}</span>
        </div>
      ) : null}
    </div>
  );
}
