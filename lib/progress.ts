import { taskIds, deliverableIds, tasks } from './curriculum.ts';

export const STATUSES = ['Not started', 'In progress', 'Completed'] as const;
export type Status = (typeof STATUSES)[number];
// Same order as curriculum.journalPrompts.
export const JOURNAL_FIELDS = ['brand', 'hook', 'audience', 'emotion', 'technique', 'application'] as const;
export type JournalEntry = { id: string; date: string } & Record<(typeof JOURNAL_FIELDS)[number], string>;
export type Data = {
  version: 1;
  statuses: Record<string, Status>;
  taskNotes: Record<string, string>;
  deliverableNotes: Record<string, string>;
  journal: JournalEntry[];
};

export const emptyData = (): Data => ({ version: 1, statuses: {}, taskNotes: {}, deliverableNotes: {}, journal: [] });
export const statusOf = (d: Data, id: string): Status => d.statuses[id] ?? 'Not started';
export const resetStatuses = (d: Data): Data => ({ ...d, statuses: {} });

export function progressPercent(completed: number, total: number): number {
  return total ? Math.floor(completed * 100 / total) : 0;
}

export function summary(d: Data) {
  const completed = tasks.filter((t) => statusOf(d, t.id) === 'Completed').length;
  const next = tasks.find((t) => statusOf(d, t.id) !== 'Completed');
  return {
    completed,
    total: tasks.length,
    percent: progressPercent(completed, tasks.length),
    next,
    currentWeek: next?.week ?? tasks[tasks.length - 1].week,
  };
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isDate = (v: unknown) =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

function checkRecord(v: unknown, name: string, known: Set<string>, strictIds: boolean, valid: (x: unknown) => boolean) {
  if (!isObject(v)) throw new Error(`"${name}" is missing or invalid.`);
  for (const [id, x] of Object.entries(v)) {
    if (strictIds && !known.has(id)) throw new Error(`"${name}" has an unknown ID: ${id}.`);
    if (!valid(x)) throw new Error(`"${name}" has an invalid value for ${id}.`);
  }
  return v;
}

/** strictIds is for imports; saved progress may outlive a removed curriculum task. */
export function parseData(text: string, strictIds: boolean): { ok: true; data: Data } | { ok: false; error: string } {
  try {
    let raw: unknown;
    try { raw = JSON.parse(text); } catch { throw new Error('The file is not valid JSON.'); }
    if (!isObject(raw)) throw new Error('The file is not a progress export.');
    if (raw.version !== 1) throw new Error('Unsupported progress version.');
    const isText = (x: unknown) => typeof x === 'string';
    const isStatus = (x: unknown) => STATUSES.includes(x as Status);
    const statuses = checkRecord(raw.statuses, 'statuses', taskIds, strictIds, isStatus) as Data['statuses'];
    const taskNotes = checkRecord(raw.taskNotes, 'taskNotes', taskIds, strictIds, isText) as Data['taskNotes'];
    const deliverableNotes = checkRecord(raw.deliverableNotes, 'deliverableNotes', deliverableIds, strictIds, isText) as Data['deliverableNotes'];
    if (!Array.isArray(raw.journal)) throw new Error('"journal" is missing or invalid.');
    const seen = new Set<string>();
    const journal = raw.journal.map((e: unknown): JournalEntry => {
      if (!isObject(e) || typeof e.id !== 'string' || !e.id || seen.has(e.id) || !isDate(e.date) || !JOURNAL_FIELDS.every((f) => isText(e[f])))
        throw new Error('A journal entry is invalid.');
      seen.add(e.id);
      const entry = e as JournalEntry;
      return { id: entry.id, date: entry.date, brand: entry.brand, hook: entry.hook, audience: entry.audience, emotion: entry.emotion, technique: entry.technique, application: entry.application };
    });
    return { ok: true, data: { version: 1, statuses, taskNotes, deliverableNotes, journal } };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
