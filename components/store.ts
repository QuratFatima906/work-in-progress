'use client';
import { useSyncExternalStore } from 'react';
import { emptyData, type Data } from '@/lib/progress';
import { KEY, load, save, type Loaded } from '@/lib/storage';

import { startAccountSync, type AccountState } from './account-sync';

type State = { data: Data; ready: boolean; message: string; account?: AccountState };
let accountSync: ReturnType<typeof startAccountSync>;
let guestState: State;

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
  guestState = state;
  accountSync = startAccountSync((account) => {
    set(account.user
      ? { data: account.data, ready: true, message: account.message, account }
      : { ...guestState, account });
  }, () => {
    const local = unsaved || blocked ? null : read();
    return local?.data ?? guestState.data;
  });
  window.addEventListener('storage', (e) => {
    // With unsaved edits in memory, keep them rather than taking the other tab's copy.
    if ((e.key !== KEY && e.key !== null) || unsaved || blocked) return;
    const latest = read();
    if (latest?.status === 'ok') {
      guestState = { ...guestState, data: latest.data };
      if (!state.account?.user) {
        set({ ...guestState, account: state.account });
      }
    }
  });
}

export function update(change: (d: Data) => Data) {
  if (!state.ready) return;
  if (state.account?.user) {
    accountSync.update(change);
    return;
  }
  // Re-read first so an edit never overwrites another tab's newer save.
  const latest = unsaved || blocked ? null : read();
  const data = change(latest?.status === 'ok' ? latest.data : state.data);
  if (blocked) {
    guestState = { ...state, data, message: BLOCKED };
    set(guestState);
    return;
  }
  try {
    save(window.localStorage, data);
    unsaved = false;
    guestState = { ...state, data, message: state.message === SAVE_FAILED ? '' : state.message };
    set(guestState);
  } catch {
    unsaved = true;
    guestState = { ...state, data, message: SAVE_FAILED };
    set(guestState);
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => void listeners.delete(listener);
}

export const useProgress = () => useSyncExternalStore(subscribe, () => state, () => SERVER);

export function copyGuestProgress(accept: boolean): void {
  accountSync.copy(accept);
}

export function clearSignedInProgress(userId: string): void {
  const latest = read();
  guestState = { ...guestState, data: latest?.data ?? guestState.data };
  accountSync.clear(userId);
}
