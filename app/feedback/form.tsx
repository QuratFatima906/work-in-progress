'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useProgress } from '@/components/store';
import { FEEDBACK_LIMIT } from '@/lib/accounts/changes';
import type { lessons } from '@/lib/lesson-links';

export function FeedbackForm({ task }: { task?: (typeof lessons)[number] }) {
  const { account } = useProgress();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const user = account?.user;
  const returnTo = task ? `/feedback?task=${encodeURIComponent(task.id)}` : '/feedback';

  async function send(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!user || busy) {
      return;
    }
    const form = event.currentTarget;
    const fields = new FormData(form);
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Learner': user.id },
        body: JSON.stringify({ message: fields.get('message'), type: fields.get('type'), taskId: task?.id ?? null }),
      });
      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.error);
      }
      form.reset();
      setNotice('Message sent. Thank you.');
    } catch (failure) {
      setError(failure instanceof Error && failure.message && !/fetch|JSON|token/i.test(failure.message)
        ? failure.message : 'Your message could not be sent. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid max-w-prose gap-5">
      <h1>Feedback</h1>
      {task && <p className="text-sm text-muted">About <Link className="link" href={task.href}>{task.title}</Link></p>}
      {account?.checking !== false ? <p role="status">Checking your session…</p> : user ? (
        <form className="grid gap-4" onSubmit={(event) => void send(event)}>
          <label className="grid max-w-56 gap-1">
            <span className="label">Type</span>
            <select name="type" className="field"><option>Feedback</option><option>Suggestion</option></select>
          </label>
          <label className="grid gap-1">
            <span className="label">Message</span>
            <textarea name="message" rows={6} className="field" required maxLength={FEEDBACK_LIMIT} aria-describedby="feedback-privacy" />
          </label>
          <p id="feedback-privacy" className="text-sm text-muted">The dashboard owner will see your name and email with your message.</p>
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={busy} className="btn btn-primary justify-self-start">{busy ? 'Sending…' : 'Send feedback'}</button>
          <p role="status">{notice}</p>
        </form>
      ) : (
        <div className="grid justify-items-start gap-4">
          <p className="text-soft">Sign in to send feedback or suggest an improvement.</p>
          <Link className="btn btn-primary" href={`/account?returnTo=${encodeURIComponent(returnTo)}`}>Sign in</Link>
        </div>
      )}
    </div>
  );
}
