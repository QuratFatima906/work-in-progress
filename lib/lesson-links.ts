import { days, tasks } from './curriculum.ts';

export const lessons = [
  ...tasks.map(({ id, title }) => ({ id, title, href: `/tasks/${id}` })),
  ...days.map(({ id, number, title }) => ({ id, title: `Etsy · Day ${number} · ${title}`, href: `/etsy/${id}` })),
];
