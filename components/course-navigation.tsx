'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { curriculum, phases } from '@/lib/curriculum';
import { countDone, type Course } from '@/lib/course-progress';
import { useProgress } from './store';
import { Tick } from './ui';

const dayLabels: Record<string, string> = {
  'etsy-d01': 'Etsy and its customers',
  'etsy-d02': 'Rules and business models',
  'etsy-d03': 'Fees and payouts in Pakistan',
  'etsy-d04': 'Potential niches',
  'etsy-d05': 'Demand and competition',
  'etsy-d06': 'Competitor analysis',
  'etsy-d07': 'Unmet customer needs',
  'etsy-d08': 'Niche and target customer',
  'etsy-d09': 'Products and pricing',
  'etsy-d10': 'Product validation',
  'etsy-d11': 'Build the first product',
  'etsy-d12': 'Shop and listing design',
  'etsy-d13': 'Account and launch checklist',
  'etsy-d14': 'Launch decision',
};

const groups = {
  marketing: curriculum.weeks.map((week) => ({
    label: `Week ${week.week}`,
    title: week.title,
    items: week.tasks.map((task) => ({
      href: `/tasks/${task.id}`, label: task.title, title: task.title, tasks: [task],
    })),
  })),
  etsy: phases.map((phase, index) => ({
    label: `Phase ${index + 1}`,
    title: phase.title,
    items: phase.days.map((day) => ({
      href: `/etsy/${day.id}`, label: dayLabels[day.id] ?? day.title,
      title: `Day ${day.number}: ${day.title}`, tasks: day.tasks,
    })),
  })),
};

export function CourseNavigation({ course }: { course: Course }) {
  const { data, unavailable } = useProgress();
  const path = usePathname();

  return groups[course].map(({ label, title, items }) => {
    const tasks = items.flatMap<{ id: string }>((item) => item.tasks);
    return (
      <section key={label} className="mb-5">
        <h2 className="flex justify-between gap-2 px-2 pb-1 text-xs font-normal text-muted">
          <span title={title}>{label}</span>
          {!unavailable && <span className="tabular-nums">{countDone(data, tasks)}/{tasks.length}</span>}
        </h2>
        <ul>
          {items.map((item) => (
            <li key={item.href}>
              <Link className="row" href={item.href} aria-current={path === item.href ? 'page' : undefined}>
                <span className="truncate" title={item.title}>{item.label}</span>
                {!unavailable && countDone(data, item.tasks) === item.tasks.length && <Tick />}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    );
  });
}
