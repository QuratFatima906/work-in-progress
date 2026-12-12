import { days, etsyTasks } from './curriculum.ts';
import { emptyData, progressPercent, statusOf, type Data } from './progress.ts';

export function countDone(data: Data, tasks: { id: string }[]): number {
  return tasks.filter(({ id }) => statusOf(data, id) === 'Completed').length;
}

export function etsySummary(data: Data) {
  const completed = countDone(data, etsyTasks);
  const total = etsyTasks.length;
  const next = days.find((day) => countDone(data, day.tasks) < day.tasks.length);
  return { completed, total, percent: progressPercent(completed, total), next };
}

export type Course = 'etsy' | 'marketing';

export function courseData(data: Data, course: Course): Data {
  function select<T>(items: Record<string, T>): Record<string, T> {
    return Object.fromEntries(Object.entries(items).filter(([id]) => id.startsWith('etsy-') === (course === 'etsy')));
  }

  return {
    version: 1,
    statuses: select(data.statuses),
    taskNotes: select(data.taskNotes),
    deliverableNotes: select(data.deliverableNotes),
    journal: data.journal.filter(({ id }) => id.startsWith('etsy-') === (course === 'etsy')),
  };
}

export function replaceCourse(data: Data, course: Course, incoming: Data): Data {
  const other = courseData(data, course === 'etsy' ? 'marketing' : 'etsy');
  const selected = courseData(incoming, course);
  return {
    version: 1,
    statuses: { ...other.statuses, ...selected.statuses },
    taskNotes: { ...other.taskNotes, ...selected.taskNotes },
    deliverableNotes: { ...other.deliverableNotes, ...selected.deliverableNotes },
    journal: [...other.journal, ...selected.journal],
  };
}

export function resetCourse(data: Data, course: Course): Data {
  return { ...data, statuses: replaceCourse(data, course, emptyData()).statuses };
}
