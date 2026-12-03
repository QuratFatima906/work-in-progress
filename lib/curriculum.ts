import curriculum from '../curriculum.json' with { type: 'json' };

export { curriculum };
export const tasks = curriculum.weeks.flatMap((w) => w.tasks.map((t) => ({ ...t, week: w.week })));
export type Task = (typeof tasks)[number];
