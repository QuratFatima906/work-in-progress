import { emptyData, parseData, type Data } from './progress.ts';

export const KEY = 'marketing-dashboard:v1';
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export type Loaded =
  | { status: 'ok'; data: Data }
  | { status: 'recovered'; data: Data; backupKey: string }
  | { status: 'blocked'; data: Data };

export function load(store: Store): Loaded {
  const raw = store.getItem(KEY);
  if (raw === null) return { status: 'ok', data: emptyData() };
  const parsed = parseData(raw, false);
  if (parsed.ok) return { status: 'ok', data: parsed.data };
  const backupKey = `${KEY}:backup:${Date.now()}`;
  try {
    store.setItem(backupKey, raw);
    store.removeItem(KEY);
  } catch {
    return { status: 'blocked', data: emptyData() };
  }
  return { status: 'recovered', data: emptyData(), backupKey };
}

export const save = (store: Store, data: Data) => store.setItem(KEY, JSON.stringify(data));
