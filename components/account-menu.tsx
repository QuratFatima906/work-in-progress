'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { lessons } from '@/lib/lesson-links';
import { copyGuestProgress, useProgress } from './store';

export function AccountLinks() {
  const { account } = useProgress();
  const path = usePathname();
  const taskId = lessons.find(lesson => lesson.href === path)?.id;
  const feedbackHref = taskId ? `/feedback?task=${encodeURIComponent(taskId)}` : '/feedback';

  return (
    <>
      <li><Link aria-current={path === '/feedback' ? 'page' : undefined} className="block py-2 hover:text-ink aria-[current=page]:font-medium aria-[current=page]:text-ink" href={feedbackHref}>Feedback</Link></li>
      <li>
        <Link aria-current={path === '/account' ? 'page' : undefined} className="block py-2 hover:text-ink aria-[current=page]:font-medium aria-[current=page]:text-ink" href={`/account?returnTo=${encodeURIComponent(path)}`}>
          {account?.user ? 'Account' : 'Sign in'}
        </Link>
      </li>
    </>
  );
}

export function CopyProgress() {
  const { account } = useProgress();

  if (!account?.offerCopy) {
    return null;
  }

  return (
    <section aria-labelledby="copy-title" className="mb-8 grid gap-3 rounded-lg border border-line p-4">
      <h2 id="copy-title">Copy progress from this browser?</h2>
      <p className="text-sm text-soft">Your account keeps its existing statuses and journal entries where they overlap. Different notes are combined. The browser copy is removed once the transfer succeeds.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" onClick={() => copyGuestProgress(true)}>Copy progress</button>
        <button type="button" className="btn" onClick={() => copyGuestProgress(false)}>Keep on this browser</button>
      </div>
    </section>
  );
}
