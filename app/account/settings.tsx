'use client';

import Link from 'next/link';
import { useState } from 'react';
import { clearSignedInProgress, useProgress } from '@/components/store';
import { Confirm } from '@/components/ui';

export function AccountSettings({ destination }: { destination: string }) {
  const { account } = useProgress();
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  const user = account?.user;

  async function signIn(): Promise<void> {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/auth/sign-in/social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: 'google', callbackURL: destination, errorCallbackURL: '/account?returnTo=/' }),
      });
      if (!response.ok) {
        throw new Error();
      }
      const { url } = await response.json();
      window.location.assign(url);
    } catch {
      setError('Google sign-in is unavailable. Try again shortly.');
      setBusy(false);
    }
  }

  async function leave(remove: boolean): Promise<void> {
    if (!user) {
      return;
    }
    setBusy(true);
    setError('');
    try {
      const response = await fetch(remove ? '/api/account' : '/api/account/sign-out', {
        method: remove ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Learner': user.id },
        body: remove ? undefined : '{}',
      });
      if (!response.ok) {
        throw new Error();
      }
      clearSignedInProgress(user.id);
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Clear all in-memory learner state on sign-out.
      window.location.assign('/');
    } catch {
      setError(remove ? 'Your account could not be deleted. Try again.' : 'You could not be signed out. Try again.');
      setBusy(false);
    }
  }

  return (
    <div className="grid max-w-prose gap-6">
      <h1>{user ? 'Account' : 'Sign in'}</h1>
      {account?.checking !== false ? <p role="status" className="text-muted">Checking your session…</p> : user ? (
        <>
          <div>
            <p>{user.name}</p>
            <p className="break-all text-sm text-muted">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" className="btn" disabled={busy || account.pending} onClick={() => void leave(false)}>
              {busy ? 'Working…' : 'Sign out'}
            </button>
            {user.admin && <Link href="/admin" className="link">Admin</Link>}
          </div>
          {account.pending && <p className="text-sm text-muted">Wait for your changes to sync before signing out.</p>}
          <section className="grid justify-items-start gap-3 border-t border-line pt-5">
            <h2>Delete my account</h2>
            <p className="text-soft">Permanently remove your account, progress, journal and feedback. Use Export to save a copy of your learning progress first.</p>
            <button type="button" className="btn" disabled={busy} onClick={() => setConfirmDelete(true)}>Delete my account</button>
          </section>
        </>
      ) : (
        <div className="grid justify-items-start gap-4">
          <p className="text-soft">Use Google to keep your progress, notes and journal across devices. You can also keep working as a guest.</p>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void signIn()}>
            {busy ? 'Connecting…' : 'Continue with Google'}
          </button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      <Link className="link justify-self-start text-sm" href="/privacy">Privacy</Link>
      <Confirm open={confirmDelete} title="Delete your account?" action="Delete account"
        body="Your account, progress, journal and feedback will be permanently deleted."
        onClose={() => setConfirmDelete(false)} onConfirm={() => void leave(true)} />
    </div>
  );
}
