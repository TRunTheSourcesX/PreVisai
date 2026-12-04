import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Edit3,
  Film,
  Grid,
  Heart,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { CreatorProfile, PitchPost } from '../types/previs';

interface ProfileViewProps {
  profile: CreatorProfile;
  isOwnProfile: boolean;
  isFollowing: boolean;
  allPitches: PitchPost[];
  savedPitchIds: string[];
  votedPitchIds: string[];
  onToggleFollow: (handle: string) => void;
  onBackToMyProfile?: () => void;
  onUpdateOwnProfile: (name: string, bio: string) => void;
  onOpenDeck: (pitch: PitchPost) => void;
  onOpenStudio: () => void;
}

type ProfileTab = 'pitches' | 'tournaments' | 'saved' | 'voted';

export function ProfileView({
  profile,
  isOwnProfile,
  isFollowing,
  allPitches,
  savedPitchIds,
  votedPitchIds,
  onToggleFollow,
  onBackToMyProfile,
  onUpdateOwnProfile,
  onOpenDeck,
  onOpenStudio,
}: ProfileViewProps) {
  const [tab, setTab] = useState<ProfileTab>('pitches');
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftBio, setDraftBio] = useState(profile.bio);

  const userPitches = allPitches.filter((p) => p.creatorHandle === profile.handle);
  const tournamentEntries = userPitches.filter((p) => Boolean(p.tournamentId));
  const savedPitches = allPitches.filter((p) => savedPitchIds.includes(p.id));
  const votedPitches = allPitches.filter((p) => votedPitchIds.includes(p.id));

  const totalVotesReceived = userPitches.reduce((acc, p) => acc + p.votes, 0);

  const displayedList =
    tab === 'pitches'
      ? userPitches
      : tab === 'tournaments'
        ? tournamentEntries
        : tab === 'saved'
          ? savedPitches
          : votedPitches;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    onUpdateOwnProfile(draftName.trim(), draftBio.trim());
    setEditing(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {!isOwnProfile && onBackToMyProfile ? (
        <button
          type="button"
          onClick={onBackToMyProfile}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:text-indigo-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to my studio profile
        </button>
      ) : null}

      {/* Instagram-style Director Profile Header */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl sm:p-7">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="previs-story-ring shrink-0 rounded-full p-[3px]">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="h-20 w-20 rounded-full border-4 border-slate-950 object-cover sm:h-24 sm:w-24"
              />
            ) : (
              <div
                className={`flex h-20 w-20 items-center justify-center rounded-full border-4 border-slate-950 bg-gradient-to-tr ${profile.avatarGradient} text-2xl font-extrabold text-white sm:h-24 sm:w-24`}
              >
                {profile.name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                @{profile.handle}
              </h1>
              {profile.verified ? <BadgeCheck className="h-5 w-5 text-indigo-400" /> : null}
              <span className="rounded-full border border-indigo-500/35 bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-bold text-indigo-300">
                {profile.badge}
              </span>
            </div>

            <p className="mt-1 text-sm font-semibold text-slate-200">{profile.name}</p>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-400 sm:text-sm">
              {profile.bio}
            </p>

            {/* Stats Row */}
            <div className="mt-4 flex flex-wrap items-center gap-5 text-xs sm:text-sm">
              <span>
                <strong className="font-extrabold text-white">{userPitches.length}</strong>{' '}
                <span className="text-slate-400">pitches</span>
              </span>
              <span>
                <strong className="font-extrabold text-indigo-300">{totalVotesReceived}</strong>{' '}
                <span className="text-slate-400">contest votes</span>
              </span>
              <span>
                <strong className="font-extrabold text-white">
                  {(profile.followers + (!isOwnProfile && isFollowing ? 1 : 0)).toLocaleString()}
                </strong>{' '}
                <span className="text-slate-400">followers</span>
              </span>
              {isOwnProfile ? (
                <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  {profile.animationCredits} Teaser Credits
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isOwnProfile ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(profile.name);
                    setDraftBio(profile.bio);
                    setEditing((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-bold text-slate-200 hover:border-indigo-400 hover:text-white"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Profile
                </button>
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="previs-cta-glow rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  + Greenlight
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onToggleFollow(profile.handle)}
                className={`rounded-xl px-5 py-2 text-xs font-bold transition ${
                  isFollowing
                    ? 'border border-slate-700 bg-slate-950 text-slate-200 hover:border-slate-600'
                    : 'previs-cta-glow bg-indigo-600 text-white hover:bg-indigo-500'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow Director'}
              </button>
            )}
          </div>
        </div>

        {/* Inline Profile Editor */}
        {editing && isOwnProfile ? (
          <form
            onSubmit={handleSaveProfile}
            className="mt-5 grid gap-3 border-t border-slate-800 pt-4 sm:grid-cols-2"
          >
            <div>
              <label htmlFor="edit-name" className="mb-1 block text-xs font-semibold text-slate-400">
                Studio Name
              </label>
              <input
                id="edit-name"
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="edit-bio" className="mb-1 block text-xs font-semibold text-slate-400">
                Director Bio
              </label>
              <input
                id="edit-bio"
                type="text"
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : null}
      </section>

      {/* Profile Content Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        {(
          [
            { id: 'pitches' as ProfileTab, label: `Pitches (${userPitches.length})`, icon: Grid },
            {
              id: 'tournaments' as ProfileTab,
              label: `Contest Entries (${tournamentEntries.length})`,
              icon: Trophy,
            },
            ...(isOwnProfile
              ? [
                  {
                    id: 'saved' as ProfileTab,
                    label: `Saved (${savedPitches.length})`,
                    icon: Bookmark,
                  },
                  {
                    id: 'voted' as ProfileTab,
                    label: `My Votes (${votedPitches.length})`,
                    icon: Heart,
                  },
                ]
              : []),
          ]
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                active
                  ? 'border-indigo-400/60 bg-indigo-500/15 text-indigo-200'
                  : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Portfolio Grid */}
      {displayedList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center">
          <Film className="mx-auto h-9 w-9 text-slate-600" />
          <p className="mt-3 text-sm font-bold text-slate-200">Nothing in this reel yet</p>
          <p className="mt-1 text-xs text-slate-400">
            Greenlight a new pitch in Studio or vote on community tournaments to fill your profile.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {displayedList.map((pitch, idx) => (
            <button
              key={pitch.id}
              type="button"
              onClick={() => onOpenDeck(pitch)}
              style={{ '--stagger': idx } as React.CSSProperties}
              className="previs-card-enter group relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 text-left transition duration-300 hover:-translate-y-0.5 hover:border-indigo-500/45 focus:outline-none"
            >
              <img
                src={pitch.frames[0]?.imageUrl}
                alt={pitch.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/15 to-transparent" />
              <div className="absolute inset-x-3 bottom-2.5">
                <p className="truncate text-sm font-extrabold text-white">{pitch.title}</p>
                <div className="mt-0.5 flex items-center justify-between text-[11px] text-slate-300">
                  <span>{pitch.genre}</span>
                  <span className="inline-flex items-center gap-1 font-mono text-amber-300">
                    <Trophy className="h-3 w-3" />
                    {pitch.votes}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
