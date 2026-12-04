import { useEffect, useRef, useState } from 'react';
import { Film, Mail, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { CreatorProfile } from '../types/previs';
import { FIVE_AGENTS } from '../utils/pitchGenerator';
import { ModalDialog } from './ModalDialog';

export interface GoogleProfilePayload {
  email: string;
  name: string;
  picture?: string;
  credential: string;
}

interface GoogleIdentityApi {
  accounts?: {
    id?: {
      initialize: (config: {
        client_id: string;
        callback: (response: { credential?: string }) => void;
        auto_select?: boolean;
        cancel_on_tap_outside?: boolean;
      }) => void;
      renderButton: (
        parent: HTMLElement,
        options: {
          type?: 'standard' | 'icon';
          theme?: 'outline' | 'filled_blue' | 'filled_black';
          size?: 'large' | 'medium' | 'small';
          text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
          shape?: 'rectangular' | 'pill' | 'circle' | 'square';
          width?: number;
        }
      ) => void;
      disableAutoSelect?: () => void;
    };
  };
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const binary = window.atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

let gsiLoadPromise: Promise<void> | null = null;
function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if ((window as Window & { google?: GoogleIdentityApi }).google?.accounts?.id) {
    return Promise.resolve();
  }
  if (gsiLoadPromise) return gsiLoadPromise;

  gsiLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In')), {
        once: true,
      });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiLoadPromise = null;
      reject(new Error('Failed to load Google Sign-In'));
    };
    document.head.appendChild(script);
  });
  return gsiLoadPromise;
}

interface AuthModalProps {
  open: boolean;
  initialMode: 'signin' | 'register';
  signedIn: boolean;
  currentUser: CreatorProfile;
  onClose: () => void;
  onSignIn: (handle: string, name: string, email?: string) => void;
  onGoogleSignIn: (profile: GoogleProfilePayload) => void;
  onSignOut: () => void;
}

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim();

/**
 * Preserves previstt.com's unmistakable Auth Modal styling:
 * bg-black/95 with 2px border-pink-400 + emerald accents,
 * enhanced with Google Identity Services OAuth (public Client ID only).
 */
export function AuthModal({
  open,
  initialMode,
  signedIn,
  currentUser,
  onClose,
  onSignIn,
  onGoogleSignIn,
  onSignOut,
}: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'register'>(initialMode);
  const [email, setEmail] = useState(currentUser.email ?? 'tom.lucas619@gmail.com');
  const [handle, setHandle] = useState(currentUser.handle);
  const [password, setPassword] = useState('');
  const [gsiError, setGsiError] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const onGoogleSignInRef = useRef(onGoogleSignIn);
  const onCloseRef = useRef(onClose);
  onGoogleSignInRef.current = onGoogleSignIn;
  onCloseRef.current = onClose;

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, open]);

  useEffect(() => {
    if (!open || !GOOGLE_CLIENT_ID) return;
    let cancelled = false;
    setGsiError(null);

    void loadGoogleIdentityScript()
      .then(() => {
        if (cancelled) return;
        const gsi = (window as Window & { google?: GoogleIdentityApi }).google?.accounts?.id;
        const container = googleBtnRef.current;
        if (!gsi || !container) return;

        gsi.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            if (!response.credential) {
              setGsiError('Google sign-in did not return a credential.');
              return;
            }
            const payload = decodeJwtPayload(response.credential);
            const gEmail = typeof payload?.email === 'string' ? payload.email : '';
            const gName =
              typeof payload?.name === 'string' ? payload.name : gEmail.split('@')[0] || 'Director';
            const gPicture = typeof payload?.picture === 'string' ? payload.picture : undefined;
            if (!gEmail) {
              setGsiError('Could not read email from Google token.');
              return;
            }
            onGoogleSignInRef.current({
              email: gEmail,
              name: gName,
              picture: gPicture,
              credential: response.credential,
            });
            onCloseRef.current();
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        container.innerHTML = '';
        gsi.renderButton(container, {
          type: 'standard',
          theme: 'filled_black',
          size: 'large',
          text: mode === 'register' ? 'signup_with' : 'continue_with',
          shape: 'pill',
          width: Math.min(340, container.clientWidth || 340),
        });
      })
      .catch(() => {
        if (!cancelled) {
          setGsiError('Google Sign-In script unavailable offline. Use email below.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHandle = (handle.trim() || email.split('@')[0] || 'director')
      .replace(/[^a-zA-Z0-9_]/g, '_')
      .toLowerCase();
    onSignIn(
      cleanHandle,
      mode === 'register' ? cleanHandle.replace(/_/g, ' ') : currentUser.name,
      email.trim()
    );
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      labelledBy="auth-modal-title"
      panelClassName="w-full max-w-md px-3"
    >
      <div className="rounded-[12px] border-2 border-pink-400 bg-black/95 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Film className="h-5 w-5 text-indigo-400" />
            <span className="text-base font-extrabold text-white">PreVis.ai</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close auth modal"
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'signin'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'register'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Register
          </button>
        </div>

        <h2 id="auth-modal-title" className="mt-4 text-lg font-extrabold text-emerald-400">
          {mode === 'signin' ? 'Welcome back' : 'Join PreVis.ai'}
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          {mode === 'signin'
            ? 'Sign in to save pitches, cast verified tournament votes, and unlock animated teasers.'
            : 'Create a free director profile to publish storyboards and compete in regional tournaments.'}
        </p>

        {/* Google OAuth (Google Identity Services — uses public Client ID only) */}
        {GOOGLE_CLIENT_ID ? (
          <div className="mt-4">
            <div
              ref={googleBtnRef}
              className="flex min-h-[44px] w-full items-center justify-center"
            />
            {gsiError ? (
              <p className="mt-1.5 text-center text-[11px] text-amber-300">{gsiError}</p>
            ) : null}
            <div className="my-4 flex items-center gap-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <span className="h-px flex-1 bg-slate-800" />
              <span>or with email</span>
              <span className="h-px flex-1 bg-slate-800" />
            </div>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className={GOOGLE_CLIENT_ID ? 'space-y-3' : 'mt-4 space-y-3'}>
          {mode === 'register' ? (
            <div>
              <label htmlFor="auth-handle" className="mb-1 block text-xs font-semibold text-slate-300">
                Director Handle
              </label>
              <input
                id="auth-handle"
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="your_studio"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-pink-400 focus:outline-none"
              />
            </div>
          ) : null}

          <div>
            <label htmlFor="auth-email" className="mb-1 block text-xs font-semibold text-slate-300">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-pink-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="auth-pass" className="mb-1 block text-xs font-semibold text-slate-300">
              Password
            </label>
            <input
              id="auth-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-pink-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="previs-cta-glow w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"
          >
            {mode === 'signin' ? 'Sign in to Studio' : 'Create Director Account'}
          </button>
        </form>

        {signedIn ? (
          <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              {currentUser.authProvider === 'google' ? (
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              ) : null}
              Active as <strong className="text-emerald-400">@{currentUser.handle}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                (
                  window as Window & { google?: GoogleIdentityApi }
                ).google?.accounts?.id?.disableAutoSelect?.();
                onSignOut();
                onClose();
              }}
              className="font-semibold text-pink-400 hover:text-pink-300"
            >
              Sign out
            </button>
          </div>
        ) : null}
      </div>
    </ModalDialog>
  );
}

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

export function AboutModal({ open, onClose }: AboutModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      labelledBy="about-previs-title"
      panelClassName="w-full max-w-2xl px-3"
    >
      <div className="max-h-[88dvh] overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400">
              <Sparkles className="h-4 w-4" />
              PreVis.ai by TomToms Tech
            </div>
            <h2
              id="about-previs-title"
              className="previs-gradient-text mt-1 text-2xl font-extrabold tracking-tight"
            >
              About PreVis.ai Social Studio
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              From first idea to a pitch worth watching — now powered by regional Shorts tournaments.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close about dialog"
            className="rounded-lg border border-slate-800 bg-slate-950 p-1.5 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          Built on the core framework of <strong>previstt.com</strong>, this remodel keeps the
          5-agent cinematic pipeline intact while turning every pitch deck into a shareable,
          Instagram-style visual post that creators can remix, save, critique, and enter into open
          regional community tournaments with vertical Shorts voting.
        </p>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {FIVE_AGENTS.map((a) => (
            <div
              key={a.key}
              className="rounded-xl border border-slate-800 bg-slate-950/90 p-3"
            >
              <p className={`text-xs font-bold ${a.colorClass}`}>
                0{a.step}. {a.name}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{a.role}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/5 px-4 py-3 text-xs text-slate-300">
          <span className="inline-flex items-center gap-2">
            <Mail className="h-4 w-4 text-indigo-400" />
            Studio contact: <strong className="text-indigo-300">tom.lucas619@gmail.com</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-indigo-600 px-3.5 py-1.5 font-bold text-white hover:bg-indigo-500"
          >
            Back to Studio
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
