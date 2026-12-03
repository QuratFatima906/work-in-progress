'use client';
import { useSyncExternalStore } from 'react';
import { emptyData, type Data } from '@/lib/progress';
import { KEY, load, save, type Loaded } from '@/lib/storage';

type State = { data: Data; ready: boolean; message: string };
const SERVER: State = { data: emptyData(), ready: false, message: '' };
const SAVE_FAILED = 'Not saved: this browser could not store your latest changes. Export your progress before closing this page.';
const BLOCKED = 'Your saved progress could not be read or backed up, so saving is off to avoid overwriting it.';

let state = SERVER;
let started = false;
let blocked = false;
let unsaved = false;
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

function read(): Loaded | null {
  try { return load(window.localStorage); } catch { return null; }
}

function start() {
  if (started) return;
  started = true;
  const r = read();
  blocked = r?.status === 'blocked';
  set({
    data: r?.data ?? emptyData(),
    ready: true,
    message: !r
      ? 'This browser is blocking storage, so progress cannot be saved.'
      : r.status === 'blocked'
        ? BLOCKED
        : r.status === 'recovered'
          ? `Your saved progress could not be read, so you are starting empty. The original is kept in this browser under "${r.backupKey}".`
          : '',
  });
  window.addEventListener('storage', (e) => {
    // With unsaved edits in memory, keep them rather than taking the other tab's copy.
    if ((e.key !== KEY && e.key !== null) || unsaved || blocked) return;
    const latest = read();
    if (latest?.status === 'ok') set({ ...state, data: latest.data });
  });
}

export function update(change: (d: Data) => Data) {
  if (!state.ready) return;
  // Re-read first so an edit never overwrites another tab's newer save.
  const latest = unsaved || blocked ? null : read();
  const data = change(latest?.status === 'ok' ? latest.data : state.data);
  if (blocked) return set({ ...state, data, message: BLOCKED });
  try {
    save(window.localStorage, data);
    unsaved = false;
    set({ ...state, data, message: state.message === SAVE_FAILED ? '' : state.message });
  } catch {
    unsaved = true;
    set({ ...state, data, message: SAVE_FAILED });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => void listeners.delete(listener);
}

export const useProgress = () => useSyncExternalStore(subscribe, () => state, () => SERVER);
