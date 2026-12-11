import { diff, SYNC_LIMIT, type Save } from '@/lib/accounts/changes';
import { parseData, type Data } from '@/lib/progress';
import { KEY } from '@/lib/storage';

const ACCOUNT_KEY = 'marketing-dashboard:account';
export const SIGNED_OUT = `${ACCOUNT_KEY}:signed-out`;
export type Learner = { id: string; name: string; email: string; admin: boolean };
type Cache = { user: Learner; data: Data };

export function readCache(): Cache | null {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNT_KEY) ?? 'null');
  } catch {
    return null;
  }
}

export function cacheAccount(cache: Cache): void {
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(cache));
}

function prefix(userId: string): string {
  return `${ACCOUNT_KEY}:pending:${userId}:`;
}

export function readQueue(userId: string): Save[] {
  try {
    return Object.keys(localStorage).filter((key) => key.startsWith(prefix(userId))).sort()
      .map((key) => JSON.parse(localStorage.getItem(key) ?? 'null')).filter(Boolean);
  } catch {
    return [];
  }
}

export function enqueue(userId: string, save: Save): void {
  localStorage.setItem(`${prefix(userId)}${Date.now()}:${save.id}`, JSON.stringify(save));
}

export function dequeue(userId: string, saveId: string): void {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(prefix(userId)) && key.endsWith(`:${saveId}`)) {
      localStorage.removeItem(key);
    }
  }
}

export function clearAccount(userId: string, broadcast: boolean): void {
  if (readCache()?.user.id === userId) {
    localStorage.removeItem(ACCOUNT_KEY);
  }
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(prefix(userId))) {
      localStorage.removeItem(key);
    }
  }
  if (broadcast) {
    localStorage.setItem(SIGNED_OUT, JSON.stringify({ userId, at: Date.now() }));
  }
}

export function fitsRequest(save: Save): boolean {
  return new TextEncoder().encode(JSON.stringify(save)).byteLength <= SYNC_LIMIT;
}

export function removeCopiedGuest(guest: Data): void {
  const raw = localStorage.getItem(KEY);
  if (raw !== null) {
    const parsed = parseData(raw, false);
    if (parsed.ok && diff(parsed.data, guest).length === 0) {
      localStorage.removeItem(KEY);
    }
  }
}
