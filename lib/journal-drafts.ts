import type { Course } from './course-progress.ts';
import { JOURNAL_FIELDS, type JournalEntry } from './progress.ts';

export function draftKey(course: Course, userId?: string): string {
  const owner = userId ? 'account:' + userId : 'guest';
  return `wip:journal:${course}:${owner}`;
}

export function readDraft(key: string, course: Course): JournalEntry | null {
  try {
    const draft = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    if (!draft || typeof draft.id !== 'string' || typeof draft.date !== 'string' ||
        draft.id.startsWith('etsy-') !== (course === 'etsy') ||
        !JOURNAL_FIELDS.every(field => typeof draft[field] === 'string')) {
      return null;
    }
    return draft;
  } catch {
    return null;
  }
}

export function storeDraft(key: string, draft: JournalEntry | null): boolean {
  try {
    if (draft) {
      sessionStorage.setItem(key, JSON.stringify(draft));
    } else {
      sessionStorage.removeItem(key);
    }
    return true;
  } catch {
    return false;
  }
}
