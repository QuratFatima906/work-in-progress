import curriculum from '../curriculum.json' with { type: 'json' };

export { curriculum };
export const tasks = curriculum.weeks.flatMap((w) => w.tasks.map((t) => ({ ...t, week: w.week })));
export type Task = (typeof tasks)[number];

import phases from '../etsy.json' with { type: 'json' };

export { phases };
export const days = phases.flatMap((phase) => phase.days);
export const etsyTasks = days.flatMap((day) => day.tasks);
export const taskIds = new Set([...tasks, ...etsyTasks].map(({ id }) => id));
export const deliverableIds = new Set([...curriculum.weeks, ...days].map(({ id }) => id));
