import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { backendConfigured, getSupabase } from '../lib/supabase';

const HASH_KEY = 'movieflix.adminPasswordHash';
const UNLOCK_KEY = 'movieflix.adminUnlocked';

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function isAdminUnlocked(): boolean {
  return sessionStorage.getItem(UNLOCK_KEY) === '1';
}

interface AdminGateProps {
  onBackToSite: () => void;
  children: (controls: {
    lock: () => void;
    changePassword: (current: string, next: string) => Promise<string | null>;
  }) => ReactNode;
}

const inputClass =
  'w-full rounded border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white placeholder-neutral-500 outline-none transition focus:border-white';

/**
 * Backend mode gate: real Supabase Auth email + password login. One admin
 * ID, set once, works in every browser (the session is kept by Supabase
 * and restored on reload). Only the admin email can write to the catalog —
 * that is enforced by row-level security on the server, not by this form.
 */
function BackendAdminGate({ onBackToSite, children }: AdminGateProps) {
  const [unlocked, setUnlocked] = useState<boolean | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    getSupabase().then((supabase) => {
      if (cancelled) return;
      supabase.auth.getSession().then(({ data }) => {
        if (!cancelled) setUnlocked(Boolean(data.session));
      });
      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) =>
        setUnlocked(Boolean(session)),
      );
      unsubscribe = () => listener.subscription.unsubscribe();
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  const lock = () => {
    void getSupabase().then((supabase) => supabase.auth.signOut());
    setUnlocked(false);
    setPassword('');
  };

  const changePassword = async (current: string, next: string): Promise<string | null> => {
    const supabase = await getSupabase();
    if (next.length < 6) return 'New password must be at least 6 characters.';
    const { data } = await supabase.auth.getUser();
    const adminEmail = data.user?.email;
    if (!adminEmail) return 'You are not logged in.';
    // Verify the current password before changing it.
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: adminEmail,
      password: current,
    });
    if (verifyError) return 'Current password is incorrect.';
    const { error } = await supabase.auth.updateUser({ password: next });
    return error ? error.message : null;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const supabase = await getSupabase();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setError('Incorrect email or password.');
        setPassword('');
      } else {
        setPassword('');
        setUnlocked(true);
      }
    } finally {
      setBusy(false);
    }
  };

  if (unlocked === null) {
    return <main className="px-4 pt-28 text-center text-neutral-400">Loading…</main>;
  }
  if (unlocked) {
    return <>{children({ lock, changePassword })}</>;
  }

  return (
    <main className="mx-auto flex max-w-[1600px] justify-center px-4 pb-16 pt-32 sm:px-8">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-xl border border-neutral-800 bg-neutral-950 p-6"
      >
        <h1 className="text-2xl font-black">
          Admin <span className="brand-text">Locked</span>
        </h1>
        <p className="mt-2 text-sm text-neutral-400">
          Enter your admin email and password to open the panel.
        </p>

        {error && (
          <p className="mt-4 rounded border border-red-800 bg-red-950/60 px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        )}

        <div className="mt-5">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-400" htmlFor="mf-admin-email">
            Email
          </label>
          <input
            id="mf-admin-email"
            type="email"
            autoComplete="username"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoFocus
          />
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-400" htmlFor="mf-admin-password">
            Password
          </label>
          <input
            id="mf-admin-password"
            type="password"
            autoComplete="current-password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full brand-gradient rounded px-4 py-2 text-sm font-black text-[#052e12] transition disabled:opacity-50"
        >
          Unlock
        </button>
        <button
          type="button"
          onClick={onBackToSite}
          className="mt-3 w-full rounded border border-neutral-700 px-4 py-2 text-sm font-semibold text-neutral-300 transition hover:border-white hover:text-white"
        >
          Back to site
        </button>
      </form>
    </main>
  );
}

/**
 * Local mode gate (no backend configured): password hash in this browser's
 * localStorage, exactly as before.
 */
function LocalAdminGate({ onBackToSite, children }: AdminGateProps) {
  const [hasPassword, setHasPassword] = useState<boolean>(
    () => localStorage.getItem(HASH_KEY) !== null,
  );
  const [unlocked, setUnlocked] = useState<boolean>(() => isAdminUnlocked());
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const unlock = () => {
    sessionStorage.setItem(UNLOCK_KEY, '1');
    setUnlocked(true);
    setPassword('');
    setConfirm('');
    setError(null);
  };

  const lock = () => {
    sessionStorage.removeItem(UNLOCK_KEY);
    setUnlocked(false);
  };

  const changePassword = async (current: string, next: string): Promise<string | null> => {
    const stored = localStorage.getItem(HASH_KEY);
    if (!stored) return 'No password is set yet.';
    if ((await sha256Hex(current)) !== stored) return 'Current password is incorrect.';
    if (next.length < 4) return 'New password must be at least 4 characters.';
    localStorage.setItem(HASH_KEY, await sha256Hex(next));
    return null;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (!hasPassword) {
        if (password.length < 4) {
          setError('Password must be at least 4 characters.');
          return;
        }
        if (password !== confirm) {
          setError('Passwords do not match.');
          return;
        }
        localStorage.setItem(HASH_KEY, await sha256Hex(password));
        setHasPassword(true);
        unlock();
      } else {
        const stored = localStorage.getItem(HASH_KEY);
        if ((await sha256Hex(password)) === stored) {
          unlock();
        } else {
          setError('Incorrect password.');
          setPassword('');
        }
      }
    } finally {
      setBusy(false);
    }
  };

  if (unlocked) {
    return <>{children({ lock, changePassword })}</>;
  }

  return (
    <main className="mx-auto flex max-w-[1600px] justify-center px-4 pb-16 pt-32 sm:px-8">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-xl border border-neutral-800 bg-neutral-950 p-6"
      >
        <h1 className="text-2xl font-black">
          Admin <span className="brand-text">{hasPassword ? 'Locked' : 'Setup'}</span>
        </h1>
        <p className="mt-2 text-sm text-neutral-400">
          {hasPassword
            ? 'Enter your admin password to open the panel.'
            : 'First time here — set an admin password. Only someone with this password will be able to open the panel.'}
        </p>

        {error && (
          <p className="mt-4 rounded border border-red-800 bg-red-950/60 px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        )}

        <div className="mt-5">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-400" htmlFor="mf-admin-password">
            {hasPassword ? 'Password' : 'New password'}
          </label>
          <input
            id="mf-admin-password"
            type="password"
            autoComplete={hasPassword ? 'current-password' : 'new-password'}
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoFocus
          />
        </div>

        {!hasPassword && (
          <div className="mt-4">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-neutral-400" htmlFor="mf-admin-confirm">
              Confirm password
            </label>
            <input
              id="mf-admin-confirm"
              type="password"
              autoComplete="new-password"
              className={inputClass}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full brand-gradient rounded px-4 py-2 text-sm font-black text-[#052e12] transition disabled:opacity-50"
        >
          {hasPassword ? 'Unlock' : 'Set password & open panel'}
        </button>
        <button
          type="button"
          onClick={onBackToSite}
          className="mt-3 w-full rounded border border-neutral-700 px-4 py-2 text-sm font-semibold text-neutral-300 transition hover:border-white hover:text-white"
        >
          Back to site
        </button>
      </form>
    </main>
  );
}

export default function AdminGate(props: AdminGateProps) {
  return backendConfigured ? <BackendAdminGate {...props} /> : <LocalAdminGate {...props} />;
}
