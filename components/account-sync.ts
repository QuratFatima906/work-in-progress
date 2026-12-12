import { draftKey, storeDraft } from '@/lib/journal-drafts';
import { apply, diff, parseSave, type Save } from '@/lib/accounts/changes';
import { emptyData, type Data } from '@/lib/progress';
import { cacheAccount, clearAccount, dequeue, enqueue, fitsRequest, readCache, readQueue, removeCopiedGuest, SIGNED_OUT, type Learner } from './account-cache';

export type AccountState = {
  user: Learner | null;
  checking: boolean;
  data: Data;
  message: string;
  pending: boolean;
  offerCopy: boolean;
};

type Session = { user: null } | { user: Learner; data: Data };
const EMPTY: AccountState = { user: null, checking: true, data: emptyData(), message: '', pending: false, offerCopy: false };
const OFFLINE = 'Changes are saved in this browser and waiting to sync.';

export function startAccountSync(publish: (state: AccountState) => void, guestData: () => Data) {
  let state = EMPTY;
  let serverData = EMPTY.data;
  let queue: Save[] = [];
  const memoryOnly = new Set<string>();
  let busy = false;
  let generation = 0;
  let timer: ReturnType<typeof setTimeout>;

  function show(next: Partial<AccountState>): void {
    state = { ...state, ...next };
    if (memoryOnly.size && state.message === OFFLINE) {
      state.message = 'Changes are waiting to sync. This browser could not store them. Keep this tab open.';
    }
    publish(state);
  }

  function project(): Data {
    return queue.reduce((data, save) => 'changes' in save ? apply(data, save.changes) : data, serverData);
  }

  function clear(userId: string, broadcast: boolean): void {
    storeDraft(draftKey('marketing', userId), null);
    storeDraft(draftKey('etsy', userId), null);
    generation++;
    queue = [];
    memoryOnly.clear();
    serverData = EMPTY.data;
    try {
      clearAccount(userId, broadcast);
    } catch {
      /* Storage may be unavailable. */
    }
    show({ ...EMPTY, checking: false });
  }

  function schedule(delay = 600): void {
    clearTimeout(timer);
    timer = setTimeout(() => void sync(), delay);
  }

  async function sync(): Promise<void> {
    if (busy) {
      return;
    }
    busy = true;
    const epoch = generation;

    try {
      const response = await fetch('/api/learning', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error();
      }
      const session: Session = await response.json();
      if (epoch !== generation) {
        return;
      }
      if (state.user && state.user.id !== session.user?.id) {
        clear(state.user.id, false);
      }
      if (!session.user) {
        show({ checking: false });
        return;
      }

      const user = session.user;
      const activeEpoch = generation;
      const changedAccount = state.user?.id !== user.id;
      serverData = session.data;
      const stored = readQueue(user.id);
      queue = [...queue, ...stored.filter((save) => !queue.some(({ id }) => id === save.id))];
      const hasCopy = queue.some((save) => 'guest' in save);
      const offerCopy = state.offerCopy || (changedAccount && !hasCopy && diff(emptyData(), guestData()).length > 0);

      remember(user);
      show({ user, data: project(), checking: false, pending: queue.length > 0, offerCopy, message: queue.length ? OFFLINE : '' });
      while (queue.length && activeEpoch === generation) {
        const save = queue[0];
        const result = await fetch('/api/learning', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Learner': user.id },
          body: JSON.stringify(save),
        });
        if (activeEpoch !== generation) {
          return;
        }
        if (result.status === 401 || result.status === 403) {
          schedule();
          return;
        }
        if (result.status === 422 && 'guest' in save) {
          const { error } = await result.json();
          memoryOnly.delete(save.id);
          dequeue(user.id, save.id);
          queue.shift();
          show({ pending: queue.length > 0, offerCopy: true, message: error });
          continue;
        }
        if (!result.ok) {
          throw new Error();
        }
        const { data }: { data: Data } = await result.json();
        if (activeEpoch !== generation) {
          return;
        }

        serverData = data;
        if ('guest' in save) {
          removeCopiedGuest(save.guest);
        }
        memoryOnly.delete(save.id);
        dequeue(user.id, save.id);
        queue.shift();
        remember(user);
        show({ data: project(), pending: queue.length > 0, message: queue.length ? OFFLINE : '' });
      }
    } catch {
      if (epoch === generation) {
        show({ checking: false, message: state.pending ? OFFLINE : 'Account sync is unavailable. Retrying shortly.' });
      }
      schedule(10000);
    } finally {
      busy = false;
    }
  }

  function remember(user: Learner): void {
    try {
      cacheAccount({ user, data: serverData });
    } catch {
      /* The server still has the data. */
    }
  }

  function add(save: Save): void {
    if (!state.user) {
      return;
    }
    queue.push(save);
    try {
      enqueue(state.user.id, save);
    } catch {
      memoryOnly.add(save.id);
    }
    show({ data: project(), pending: true, message: OFFLINE });
    schedule();
  }

  const cached = readCache();
  if (cached) {
    serverData = cached.data;
    queue = readQueue(cached.user.id);
    show({ user: cached.user, data: project(), pending: queue.length > 0 });
  }
  window.addEventListener('online', () => schedule(0));
  window.addEventListener('focus', () => schedule(0));
  window.addEventListener('storage', (event) => {
    if (event.key === SIGNED_OUT && event.newValue && JSON.parse(event.newValue).userId === state.user?.id && state.user) {
      clear(state.user.id, false);
    }
  });
  void sync();

  return {
    update(change: (data: Data) => Data): void {
      const changes = diff(state.data, change(state.data));
      if (changes.length) {
        const save = parseSave({ id: crypto.randomUUID(), changes });
        if (save && fitsRequest(save)) {
          add(save);
        } else {
          show({ message: 'These changes exceed the account sync limits. Shorten your notes or import a smaller file.' });
        }
      }
    },
    copy(accept: boolean): void {
      if (accept) {
        const save = { id: crypto.randomUUID(), guest: guestData() };
        if (!parseSave(save) || !fitsRequest(save)) {
          show({ message: 'Browser progress exceeds the account sync limits. Shorten the browser notes or keep the browser copy.' });
          return;
        }
        add(save);
      }
      show({ offerCopy: false });
    },
    clear(userId: string): void {
      clear(userId, true);
    },
  };
}
