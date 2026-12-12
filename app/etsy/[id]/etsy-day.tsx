'use client';

import Link from 'next/link';
import { days, phases } from '@/lib/curriculum';
import { countDone } from '@/lib/course-progress';
import { statusOf } from '@/lib/progress';
import { update, useProgress } from '@/components/store';
import { ExternalLink, Notes } from '@/components/ui';

export function EtsyDay({ index }: { index: number }) {
  const { data, ready } = useProgress();
  const day = days[index];
  const phase = phases.find(({ days }) => days.includes(day));
  const completed = countDone(data, day.tasks);
  const prev = days[index - 1];
  const next = days[index + 1];

  return (
    <article>
      <p className="text-sm text-muted">{phase?.title} · Day {day.number} · {day.minutes} min</p>
      <h1 className="mt-2">{day.title}</h1>
      <p className="prose mt-2">{day.goal}</p>
      <section className="mt-8">
        <h2 className="flex justify-between">Checklist
          <span className="label" role="status">{completed} of {day.tasks.length} completed</span>
        </h2>
        {day.tasks.map(({ id, text }) => (
          <label key={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
            <input type="checkbox" className="mt-1 size-4 shrink-0 accent-done" disabled={!ready}
              checked={statusOf(data, id) === 'Completed'}
              onChange={(event) => {
                const checked = event.target.checked;
                update((d) => ({ ...d, statuses: { ...d.statuses, [id]: checked ? 'Completed' : 'Not started' } }));
              }} />
            <span className="prose">{text}</span>
          </label>
        ))}
      </section>
      <section className="mt-6">
        <h2>Resources</h2>
        <ul className="mt-1">{day.resources.map((r) => <li key={r.url}><ExternalLink href={r.url}>{r.title}</ExternalLink></li>)}</ul>
      </section>
      <section className="mt-6">
        <h2>Deliverable</h2>
        <p className="prose mt-1">{day.deliverable}</p>
      </section>
      <div className="mt-8 border-t border-line pt-6">
        <Notes kind="deliverableNotes" id={day.id} label="Day notes" />
        <p className="label">Keep identity and payment details out of your notes.</p>
      </div>
      <nav aria-label="Days" className="mt-8 flex flex-wrap justify-end gap-3 border-t border-line pt-6">
        {prev && <Link className="btn" href={`/etsy/${prev.id}`}>Previous day</Link>}
        <Link className="btn" href={next ? `/etsy/${next.id}` : '/etsy'}>{next ? 'Next day' : 'Overview'}</Link>
      </nav>
    </article>
  );
}
