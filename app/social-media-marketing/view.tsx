'use client';
import Link from 'next/link';
import { useProgress } from '@/components/store';
import { curriculum } from '@/lib/curriculum';
import { summary } from '@/lib/progress';

export function Overview() {
  const { data, unavailable } = useProgress();
  const s = summary(data);
  const week = curriculum.weeks.find((w) => w.week === s.currentWeek)!;
  return (
    <>
      <h1>Social Media Marketing</h1>
      {unavailable ? (
        <p className="mt-8 text-muted">Progress unavailable</p>
      ) : (
        <>
          <p className="mt-8 text-4xl font-medium tracking-tight tabular-nums">{s.percent}%</p>
          <progress className="mt-3 progress" value={s.completed} max={s.total} aria-label="Tasks completed" />
          <p className="mt-1 text-muted">{s.completed} of {s.total} tasks completed</p>
          <section className="mt-8 border-t border-line pt-6">
            <p className="label">Current week</p>
            <h2 className="mt-1">Week {week.week}: {week.title}</h2>
            <p className="mt-2">{week.objective}</p>
            <p className="mt-2"><span className="text-muted">Deliverable: </span>{week.deliverable}</p>
          </section>
          <section className="mt-8 border-t border-line pt-6">
            <p className="label">Next task</p>
            {s.next ? (
              <>
                <h2 className="mt-1">Day {s.next.day}: {s.next.title}</h2>
                <Link className="btn btn-primary mt-4" href={`/tasks/${s.next.id}`}>Open task</Link>
              </>
            ) : <p className="mt-1 text-done">All {s.total} tasks are completed.</p>}
          </section>
        </>
      )}
    </>
  );
}
