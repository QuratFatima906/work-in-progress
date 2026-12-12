'use client';
import { useSyncExternalStore } from 'react';
import { emptyData, type Data } from '@/lib/progress';
import { KEY } from '@/lib/storage';
import { guestProgress } from '@/lib/guest-progress';

import { startAccountSync, type AccountState } from './account-sync';

type State = { data: Data; ready: boolean; retry?: boolean; unavailable?: boolean; message: string; account?: AccountState };
let accountSync: ReturnType<typeof startAccountSync>;
let guestState: State;

const SERVER: State = { data: emptyData(), ready: false, message: '' };
const guest = guestProgress(() => window.localStorage);

let state = SERVER;
let started = false;
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

function start() {
  if (started) {
    return;
  }
  started = true;
  guestState = guest.refresh();
  set(guestState);
  accountSync = startAccountSync((account) => {
    set(account.user
      ? { data: account.data, ready: true, message: account.message, account }
      : { ...guestState, account });
  }, () => guest.refresh().data);
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY && event.key !== null) {
      return;
    }
    guestState = guest.refresh();
    if (!state.account?.user) {
      set({ ...guestState, account: state.account });
    }
  });
}

export function retryGuestSave(): void {
  if (!state.account?.user) {
    guestState = guest.retry();
    set({ ...guestState, account: state.account });
  }
}

export function update(change: (d: Data) => Data) {
  if (!state.ready) return;
  if (state.account?.user) {
    accountSync.update(change);
    return;
  }
  guestState = guest.update(change);
  set({ ...guestState, account: state.account });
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
  guestState = guest.refresh();
  accountSync.clear(userId);
}
