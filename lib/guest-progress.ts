import { apply, diff } from './accounts/changes.ts';
import { emptyData, type Data } from './progress.ts';
import { load, save, type Loaded } from './storage.ts';

const blocked = 'Could not read your saved progress. Changes stay in this tab until you retry. Export before closing.';
const failed = 'Could not save your changes. Retry or export before closing this tab.';

export function guestProgress(storage: () => Parameters<typeof load>[0]) {
  let base = emptyData();
  let data = base;
  let message = '';
  let pending = false;
  let unavailable = false;

  function snapshot() {
    return { data, message, unavailable, retry: pending, ready: true };
  }

  function read(): Loaded {
    try {
      return load(storage());
    } catch {
      return { status: 'blocked', data };
    }
  }

  function readAvailable(): Data | null {
    const result = read();
    if (result.status === 'blocked') {
      pending = true;
      unavailable = true;
      message = blocked;
      return null;
    }
    if (result.status === 'recovered') {
      message = `Unreadable progress was backed up under "${result.backupKey}".`;
    }
    return result.data;
  }

  function refresh() {
    const latest = pending ? null : readAvailable();
    if (latest) {
      base = latest;
      data = latest;
    }
    return snapshot();
  }

  function persist(next: Data) {
    try {
      save(storage(), next);
      base = next;
      data = next;
      pending = false;
    } catch {
      pending = true;
      message = failed;
    }
    return snapshot();
  }

  function update(change: (current: Data) => Data) {
    refresh();
    data = change(data);
    return pending ? snapshot() : persist(data);
  }

  function retry() {
    message = '';
    const latest = readAvailable();
    if (!latest) {
      return snapshot();
    }

    const changes = diff(base, data);
    const concurrent = diff(base, latest);
    const conflict = changes.some((edit) => concurrent.some((other) =>
      edit.id === other.id && edit.kind === other.kind &&
      JSON.stringify(edit.value) !== JSON.stringify(other.value)));
    if (conflict) {
      pending = true;
      message = 'Saved progress differs from your edits. Export your changes before reloading to avoid losing them.';
      return snapshot();
    }
    unavailable = false;
    if (!changes.length) {
      pending = false;
      base = latest;
      data = latest;
      return snapshot();
    }
    return persist(apply(latest, changes));
  }

  return { refresh, update, retry };
}
