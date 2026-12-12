'use client';

import Link from 'next/link';
import { useProgress } from '@/components/store';
import { etsySummary } from '@/lib/course-progress';
import { days } from '@/lib/curriculum';

export function EtsyOverview() {
  const { data, unavailable } = useProgress();
  const { completed, total, percent, next } = etsySummary(data);
  return (
    <>
      <h1>From idea to Etsy shop</h1>
      <p className="prose mt-2">A two-week practical roadmap to understand Etsy, research demand, validate a niche and prepare a shop for launch.</p>
      {unavailable ? (
        <p className="mt-8 text-muted">Progress unavailable</p>
      ) : (
        <>
          <p className="mt-8 text-4xl font-medium tracking-tight tabular-nums">{percent}%</p>
          <progress className="mt-3 progress" value={completed} max={total} aria-label="Tasks completed" />
          <p className="mt-1 text-muted">{completed} of {total} tasks completed</p>
          <section className="mt-8 border-t border-line pt-6">
            <p className="label">{next ? 'Next day' : 'Course completed'}</p>
            {next && <h2 className="mt-1">Day {next.number} · {next.title}</h2>}
            <p className="mt-2">{next?.goal}</p>
            <Link className="btn btn-primary mt-4" href={`/etsy/${(next ?? days[0]).id}`}>{next ? 'Open day' : 'Review from day 1'}</Link>
          </section>
        </>
      )}
      <aside role="note" aria-label="Roadmap tip" className="mt-8 flex items-start gap-3 rounded-lg bg-fill/60 p-4 text-sm leading-relaxed text-soft">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 size-4.5 shrink-0 text-muted"
          fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 17c0-3-4-3.5-4-8a7 7 0 1 1 14 0c0 4.5-4 5-4 8H9Zm1 3h4m-3 2h2" />
        </svg>
        <div className="space-y-2 text-pretty">
          <p>Follow the plan at your own pace. Set aside 60–90 minutes each day and up to two hours for building your product.</p>
          <p>Keep track of your research in a notebook or spreadsheet. Treat third-party sales estimates as a guide. Check Etsy for current fees and rules. You don’t need to buy any paid tools to get started.</p>
        </div>
      </aside>
    </>
  );
}
