'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { phases } from '@/lib/curriculum';
import { countDone } from '@/lib/course-progress';
import { useProgress } from './store';
import { Tick } from './ui';

export function EtsyNavigation() {
  const { data } = useProgress();
  const path = usePathname();

  return phases.map(({ title, days }, index) => {
    const tasks = days.flatMap((day) => day.tasks);
    return (
      <section key={title} className="mb-5">
        <h2 className="flex justify-between gap-2 px-2 pb-1 text-xs font-normal text-muted">
          <span>Phase {index + 1} · {title}</span>
          <span className="tabular-nums">{countDone(data, tasks)}/{tasks.length}</span>
        </h2>
        <ul>
          {days.map((day) => {
            const href = `/etsy/${day.id}`;
            return (
              <li key={day.id}>
                <Link className="row" href={href} aria-current={path === href ? 'page' : undefined}>
                  <span>{day.number}. {day.title}</span>
                  {countDone(data, day.tasks) === day.tasks.length && <Tick />}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    );
  });
}
