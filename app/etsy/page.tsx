'use client';

import Link from 'next/link';
import { useProgress } from '@/components/store';
import { etsySummary } from '@/lib/course-progress';
import { days } from '@/lib/curriculum';

export default function EtsyOverview() {
  const { data } = useProgress();
  const { completed, total, percent, next } = etsySummary(data);
  return (
    <>
      <h1>From idea to Etsy shop</h1>
      <p className="prose mt-2">A two-week practical roadmap to understand Etsy, research demand, validate a niche and prepare a shop for launch.</p>
      <p className="mt-8 text-4xl font-medium tracking-tight tabular-nums">{percent}%</p>
      <progress className="mt-3 progress" value={completed} max={total} aria-label="Tasks completed" />
      <p className="mt-1 text-muted">{completed} of {total} tasks completed</p>
      <section className="mt-8 border-t border-line pt-6">
        <p className="label">{next ? 'Next day' : 'Course completed'}</p>
        {next && <h2 className="mt-1">Day {next.number} · {next.title}</h2>}
        <p className="mt-2">{next?.goal}</p>
        <Link className="btn btn-primary mt-4" href={`/etsy/${(next ?? days[0]).id}`}>{next ? 'Open day' : 'Review from day 1'}</Link>
      </section>
      <section className="mt-8 border-t border-line pt-6">
        <h2>Working through the roadmap</h2>
        <p className="prose mt-2">Choose any day and work at your own pace. Allow 60–90 minutes per day and up to two hours to build your product.</p>
        <p className="prose mt-2">Keep research in your notes or a spreadsheet. Treat sales estimates as estimates and check current fees and rules with Etsy. All paid tools are optional.</p>
      </section>
    </>
  );
}
