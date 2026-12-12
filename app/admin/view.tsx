'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useProgress } from '@/components/store';
import { tasks, days } from '@/lib/curriculum';
import { lessons } from '@/lib/lesson-links';

const courses = [
  { id: 'marketing', title: 'Social Media Marketing', items: tasks },
  { id: 'etsy', title: 'The Etsy Experiment', items: days.flatMap(day =>
    day.tasks.map(task => ({ id: task.id, title: `Day ${day.number} · ${task.text}` }))) },
] as const;

type Analytics = {
  courses: Record<'marketing' | 'etsy', { started: number; completed: number }>;
  totals: { accounts: number; started: number; completed: number; active: number };
  tasks: { id: string; done: number }[];
};
type Feedback = {
  id: string;
  type: string;
  message: string;
  taskId: string | null;
  createdAt: string;
  name: string;
  email: string;
};
type FeedbackPage = { feedback: Feedback[]; before: string | null };
type Data = { userId: string; analytics: Analytics; feedback: FeedbackPage };

async function load<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal, cache: 'no-store' });
  if (!response.ok) {
    throw new Error(response.status === 403 ? 'Admin access is required.' : 'The admin data could not be loaded.');
  }
  return response.json();
}

export function AdminPage() {
  const { account } = useProgress();
  const userId = account?.user?.admin ? account.user.id : null;
  const [data, setData] = useState<Data>();
  const [error, setError] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);
  const current = data?.userId === userId ? data : undefined;

  useEffect(() => {
    if (!userId) {
      return;
    }
    const controller = new AbortController();
    void Promise.all([
      load<Analytics>('/api/admin/analytics', controller.signal),
      load<FeedbackPage>('/api/admin/feedback', controller.signal),
    ]).then(([analytics, feedback]) => {
      if (!controller.signal.aborted) {
        setData({ userId, analytics, feedback });
      }
    }).catch((failure: Error) => {
      if (!controller.signal.aborted) {
        setError(failure.message);
      }
    });
    return () => controller.abort();
  }, [userId]);

  async function more(): Promise<void> {
    if (!current?.feedback.before || loadingMore) {
      return;
    }
    setLoadingMore(true);
    setError('');
    try {
      const page = await load<FeedbackPage>(`/api/admin/feedback?before=${encodeURIComponent(current.feedback.before)}`);
      setData((previous) => previous === current ? {
        ...current,
        feedback: { feedback: [...current.feedback.feedback, ...page.feedback], before: page.before },
      } : previous);
    } catch {
      setError('More messages could not be loaded. Try again.');
    } finally {
      setLoadingMore(false);
    }
  }

  const totals = current?.analytics.totals;
  const taskCounts = new Map(current?.analytics.tasks.map(({ id, done }) => [id, done]));

  return (
    <div className="grid gap-8">
      <h1>Admin</h1>
      {account?.checking !== false ? <p role="status">Checking your session…</p> :
        !account.user ? <Link href="/account?returnTo=/admin" className="link justify-self-start">Sign in</Link> :
        !userId ? <p>Admin access is required.</p> : null}
      {userId && error && <p role="alert">{error}</p>}
      {userId && !current && !error && <p role="status">Loading analytics and feedback…</p>}
      {totals && current && (
        <>
          <section className="grid gap-3">
            <h2>Course analytics</h2>
            <dl className="grid grid-cols-2 gap-4 border-y border-line py-4 sm:grid-cols-4">
              {[
                ['Accounts', totals.accounts],
                ['Started any course', totals.started],
                ['Completed any course', totals.completed],
                ['Active in 7 days', totals.active],
              ].map(([label, count]) => (
                <div key={label}>
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="text-2xl tabular-nums">{count}</dd>
                </div>
              ))}
            </dl>
          </section>
          {courses.map(course => (
            <section key={course.id} className="grid gap-3">
              <h2>{course.title}</h2>
              <p className="text-sm text-soft tabular-nums">
                {current.analytics.courses[course.id].started} started · {current.analytics.courses[course.id].completed} completed
              </p>
              <details>
                <summary className="py-2 text-sm font-medium">Completed by task</summary>
                <table className="w-full text-left text-sm">
                  <thead><tr><th scope="col" className="py-2">Task</th><th scope="col" className="py-2 text-right">Learners</th></tr></thead>
                  <tbody>
                    {course.items.map(({ id, title }) => (
                      <tr key={id} className="border-t border-line">
                        <th scope="row" className="py-2 pr-3 font-normal">{title}</th>
                        <td className="text-right tabular-nums">{taskCounts.get(id) ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </section>
          ))}
          <section className="grid gap-3">
            <h2>Feedback and suggestions</h2>
            {current.feedback.feedback.length === 0 && <p className="text-muted">No messages yet.</p>}
            {current.feedback.feedback.map((item) => (
              <article key={item.id} className="grid gap-2 border-t border-line py-3">
                <h3 className="font-medium">{item.type}</h3>
                <p className="text-sm text-muted [overflow-wrap:anywhere]">{item.name} · {item.email}</p>
                <p className="text-sm text-muted">
                  <time dateTime={item.createdAt}>{item.createdAt.slice(0, 10)}</time>
                  {item.taskId && <> · {lessons.find(({ id }) => id === item.taskId)?.title ?? item.taskId}</>}
                </p>
                <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{item.message}</p>
              </article>
            ))}
            {current.feedback.before && (
              <button type="button" className="btn justify-self-start" disabled={loadingMore} onClick={() => void more()}>
                {loadingMore ? 'Loading…' : 'Load older messages'}
              </button>
            )}
          </section>
        </>
      )}
    </div>
  );
}
