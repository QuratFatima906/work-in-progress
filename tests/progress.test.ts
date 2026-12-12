import test from 'node:test';
import assert from 'node:assert/strict';
import { tasks, curriculum } from '../lib/curriculum.ts';
import { emptyData, parseData, resetStatuses, summary, type Data } from '../lib/progress.ts';
import { guestProgress } from '../lib/guest-progress.ts';
import { KEY, load, save } from '../lib/storage.ts';

function fake(initial: Record<string, string> = {}) {
  const m = new Map(Object.entries(initial));
  return {
    m,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}
const full = (): Data => ({
  version: 1,
  statuses: { 'w1-d1': 'Completed', 'w1-d2': 'In progress' },
  taskNotes: { 'w1-d1': 'note ’ 👟' },
  deliverableNotes: { 'week-1': 'done' },
  journal: [{ id: 'a', date: '2026-12-03', brand: 'B', hook: '', audience: '', emotion: '', technique: '', application: '' }],
});

test('curriculum: 8 weeks of 5, 40 unique tasks in day order', () => {
  assert.deepEqual(curriculum.weeks.map((w) => w.tasks.length), Array(8).fill(5));
  assert.equal(new Set(tasks.map((t) => t.id)).size, 40);
  assert.deepEqual(tasks.map((t) => t.day), Array.from({ length: 40 }, (_, i) => i + 1));
});
test('empty progress starts at week 1', () => {
  const s = summary(emptyData());
  assert.deepEqual([s.completed, s.percent, s.currentWeek, s.next?.id], [0, 0, 1, 'w1-d1']);
});
test('only Completed counts; a skipped task holds the current week', () => {
  const d = emptyData();
  for (const t of tasks.slice(0, 10)) d.statuses[t.id] = 'Completed';
  d.statuses['w1-d3'] = 'In progress';
  const s = summary(d);
  assert.deepEqual([s.completed, s.currentWeek, s.next?.id], [9, 1, 'w1-d3']);
});
test('percent never rounds up to 100; all done shows week 8', () => {
  const d = emptyData();
  for (const t of tasks) d.statuses[t.id] = 'Completed';
  const s = summary(d);
  assert.deepEqual([s.percent, s.currentWeek, s.next], [100, 8, undefined]);
  d.statuses['w8-d5'] = 'Not started';
  assert.equal(summary(d).percent, 97);
});
test('reset clears statuses only', () => {
  assert.deepEqual(resetStatuses(full()), { ...full(), statuses: {} });
});
test('export/import round trip', () => {
  assert.deepEqual(parseData(JSON.stringify(full()), true), { ok: true, data: full() });
});
test('import rejects anything invalid', () => {
  const bad = [
    'nope', 'null', '[]', '{}',
    JSON.stringify({ ...full(), version: 2 }),
    JSON.stringify({ ...full(), statuses: { 'w1-d1': 'Done' } }),
    JSON.stringify({ ...full(), statuses: { 'w9-d1': 'Completed' } }),
    JSON.stringify({ ...full(), taskNotes: { toString: 'x' } }),
    '{"version":1,"statuses":{"__proto__":"Completed"},"taskNotes":{},"deliverableNotes":{},"journal":[]}',
    JSON.stringify({ ...full(), taskNotes: { 'w1-d1': 5 } }),
    JSON.stringify({ ...full(), journal: [{ id: 'a' }] }),
    JSON.stringify({ ...full(), journal: [...full().journal, ...full().journal] }),
    JSON.stringify({ ...full(), journal: [{ ...full().journal[0], date: '2026-02-31' }] }),
  ];
  for (const text of bad) assert.equal(parseData(text, true).ok, false, text);
});
test('save then load returns the same data', () => {
  const s = fake();
  save(s, full());
  assert.deepEqual(load(s), { status: 'ok', data: full() });
});
test('loading nothing writes nothing', () => {
  const s = fake();
  assert.deepEqual(load(s), { status: 'ok', data: emptyData() });
  assert.equal(s.m.size, 0);
});
test('stored progress survives a removed curriculum task', () => {
  const s = fake({ [KEY]: JSON.stringify({ ...full(), statuses: { gone: 'Completed' } }) });
  assert.equal(load(s).status, 'ok');
});
test('corrupt data is set aside, not lost', () => {
  const s = fake({ [KEY]: '{broken' });
  const r = load(s);
  assert.equal(r.status, 'recovered');
  if (r.status === 'recovered') assert.equal(s.m.get(r.backupKey), '{broken');
});
test('corrupt data stays put if the backup cannot be written', () => {
  const s = fake({ [KEY]: '{broken' });
  s.setItem = () => { throw new Error('quota'); };
  assert.equal(load(s).status, 'blocked');
  assert.equal(s.m.get(KEY), '{broken');
});

test('failed initial reads and re-reads preserve the original until a successful retry', () => {
  for (const failInitially of [true, false]) {
    const original = JSON.stringify(full());
    const store = fake({ [KEY]: original });
    const session = guestProgress(() => store);
    if (!failInitially) {
      session.refresh();
    }
    const read = store.getItem;
    store.getItem = () => { throw Error('Read failed'); };
    session.refresh();
    const result = session.update(d => ({ ...d, statuses: { ...d.statuses, 'etsy-d01-t01': 'Completed' } }));
    assert.equal(result.unavailable, true);
    assert.equal(result.retry, true);
    assert.equal(store.m.get(KEY), original);
    store.getItem = read;
    const restored = session.retry();
    assert.equal(restored.unavailable, false);
    assert.equal(restored.retry, false);
    assert.deepEqual(load(store).data.statuses, { ...full().statuses, 'etsy-d01-t01': 'Completed' });
  }
});

test('retry refuses to overwrite conflicting notes after a failed write', () => {
  const store = fake({ [KEY]: JSON.stringify(full()) });
  const session = guestProgress(() => store);
  const write = store.setItem;
  store.setItem = () => { throw Error('Quota reached'); };
  session.update(d => ({ ...d, taskNotes: { 'w1-d1': 'Draft' } }));
  store.setItem = write;
  save(store, { ...full(), taskNotes: { 'w1-d1': 'New notes' } });
  const result = session.retry();
  assert.equal(result.retry, true);
  assert.equal(result.unavailable, false);
  assert.equal(result.data.taskNotes['w1-d1'], 'Draft');
  assert.equal(load(store).data.taskNotes['w1-d1'], 'New notes');
});

test('failed backup during editing never replaces the unreadable record', () => {
  const store = fake({});
  const session = guestProgress(() => store);
  session.refresh();
  store.m.set(KEY, 'bad');
  const write = store.setItem;
  store.setItem = (key, value) => {
    if (key !== KEY) {
      throw Error('Backup failed');
    }
    write(key, value);
  };
  assert.equal(session.update(() => full()).retry, true);
  assert.equal(store.getItem(KEY), 'bad');
});
