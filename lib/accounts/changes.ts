import { curriculum, tasks } from '../curriculum.ts';
import { emptyData, JOURNAL_FIELDS, parseData, STATUSES, type Data, type JournalEntry, type Status } from '../progress.ts';

export const NOTE_LIMIT = 16000;
export const FEEDBACK_LIMIT = 3000;
export const SYNC_LIMIT = 4 * 1024 * 1024;
export const kinds = ['statuses', 'taskNotes', 'deliverableNotes', 'journal'] as const;
export type Change = { kind: typeof kinds[number]; id: string; value: string | JournalEntry | null };
export type Save = { id: string; changes: Change[] } | { id: string; guest: Data };

const taskIds = new Set(tasks.map(({ id }) => id));
const weekIds = new Set(curriculum.weeks.map(({ id }) => id));
const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const validText = (value: unknown, limit: number): value is string =>
  typeof value === 'string' && value.length <= limit && !value.includes('\0');

function items(data: Data, kind: Change['kind']): Record<string, string | JournalEntry> {
  return kind === 'journal' ? Object.fromEntries(data.journal.map((entry) => [entry.id, entry])) : data[kind];
}

export function diff(before: Data, after: Data): Change[] {
  return kinds.flatMap((kind) => {
    const previous = items(before, kind);
    const next = items(after, kind);

    return [...new Set([...Object.keys(previous), ...Object.keys(next)])]
      .filter((id) => JSON.stringify(previous[id]) !== JSON.stringify(next[id]))
      .map((id) => ({ kind, id, value: Object.hasOwn(next, id) ? next[id] : null }));
  });
}

export function apply(data: Data, changes: Change[]): Data {
  const next = structuredClone(data);
  for (const { kind, id, value } of changes) {
    if (kind === 'journal') {
      next.journal = next.journal.filter((entry) => entry.id !== id);
      if (value && typeof value === 'object') {
        next.journal.push(value);
      }
    } else if (value === null) {
      delete next[kind][id];
    } else {
      Object.defineProperty(next[kind], id, { value, enumerable: true, writable: true, configurable: true });
    }
  }
  return next;
}

function mergeNotes(account: Record<string, string>, guest: Record<string, string>): Record<string, string> {
  return Object.fromEntries([...new Set([...Object.keys(account), ...Object.keys(guest)])].map((id) => {
    const saved = Object.hasOwn(account, id) ? account[id] : '';
    const local = Object.hasOwn(guest, id) ? guest[id] : '';
    const combined = saved && local && saved !== local ? [saved, local].join('\n---\n') : saved || local;

    return [id, combined];
  }));
}

export function mergeGuest(account: Data, guest: Data): Data {
  const journal = new Map(guest.journal.map((entry) => [entry.id, entry]));
  for (const entry of account.journal) {
    journal.set(entry.id, entry);
  }
  return {
    version: 1,
    statuses: { ...guest.statuses, ...account.statuses },
    taskNotes: mergeNotes(account.taskNotes, guest.taskNotes),
    deliverableNotes: mergeNotes(account.deliverableNotes, guest.deliverableNotes),
    journal: [...journal.values()],
  };
}

function parseChange(candidate: unknown, allowRetired = false): Change | null {
  if (!record(candidate)) {
    return null;
  }
  const { id, kind, value } = candidate;
  if (!validText(id, 128) || !id) {
    return null;
  }
  if (kind === 'journal') {
    const parsed = parseData(JSON.stringify({ ...emptyData(), journal: [value] }), true);
    if (value === null) {
      return { kind, id, value };
    }
    if (parsed.ok && parsed.data.journal[0].id === id &&
      JOURNAL_FIELDS.every((field) => validText(parsed.data.journal[0][field], NOTE_LIMIT))) {
      return { kind, id, value: parsed.data.journal[0] };
    }
  }
  if (kind === 'statuses' && (allowRetired || value === null || taskIds.has(id)) && (value === null || STATUSES.includes(value as Status))) {
    return { kind, id, value: value as Status | null };
  }
  if ((kind === 'taskNotes' && (allowRetired || value === null || taskIds.has(id)) ||
    kind === 'deliverableNotes' && (allowRetired || value === null || weekIds.has(id))) &&
    (value === null || validText(value, NOTE_LIMIT))) {
    return { kind, id, value };
  }
  return null;
}

export function parseSave(payload: unknown): Save | null {
  if (!record(payload) || typeof payload.id !== 'string' || !/^[\da-f-]{36}$/i.test(payload.id)) {
    return null;
  }
  if ('guest' in payload) {
    const parsed = parseData(JSON.stringify(payload.guest), false);
    if (!parsed.ok) {
      return null;
    }
    const changes = diff(emptyData(), parsed.data);
    if (changes.length > 1000 || !changes.every((change) => parseChange(change, true))) {
      return null;
    }
    return { id: payload.id, guest: apply(emptyData(), changes) };
  }
  if (!Array.isArray(payload.changes) || !payload.changes.length || payload.changes.length > 1000) {
    return null;
  }
  const changes = payload.changes.map((change) => parseChange(change));
  if (changes.some((change) => change === null)) {
    return null;
  }
  return { id: payload.id, changes: changes.filter((change) => change !== null) };
}
