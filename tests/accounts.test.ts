import assert from 'node:assert/strict';
import test from 'node:test';
import { apply, diff, mergeGuest, NOTE_LIMIT, parseSave } from '../lib/accounts/changes.ts';
import { tasks, curriculum } from '../lib/curriculum.ts';
import { emptyData, type JournalEntry } from '../lib/progress.ts';

const [first, second] = tasks.map(({ id }) => id);
const deliverable = curriculum.weeks[0].id;
const journal: JournalEntry = {
  id: 'entry', date: '2026-12-03', brand: 'Brand', hook: '', audience: '', emotion: '', technique: '', application: '',
};

test('guest merge keeps account conflicts and combines different non-empty notes', () => {
  const account = emptyData();
  account.statuses[first] = 'In progress';
  account.taskNotes[first] = 'Account note';
  account.deliverableNotes[deliverable] = 'Same note';
  account.journal.push(journal);

  const guest = emptyData();
  guest.statuses[first] = 'Completed';
  guest.statuses[second] = 'Completed';
  guest.taskNotes[first] = 'Browser note';
  guest.deliverableNotes[deliverable] = 'Same note';
  guest.journal.push({ ...journal, brand: 'Browser conflict' }, { ...journal, id: 'unique' });

  const merged = mergeGuest(account, guest);
  assert.deepEqual(merged.statuses, { [first]: 'In progress', [second]: 'Completed' });
  assert.equal(merged.taskNotes[first], 'Account note\n---\nBrowser note');
  assert.equal(merged.deliverableNotes[deliverable], 'Same note');
  assert.equal(merged.journal.find(({ id }) => id === journal.id)?.brand, journal.brand);
  assert.equal(merged.journal.length, 2);
});

test('independent item changes keep other edits and support deletions', () => {
  const baseline = emptyData();
  baseline.journal.push(journal);
  const firstDevice = { ...baseline, statuses: { [first]: 'Completed' } } as const;
  const secondDevice = { ...baseline, taskNotes: { [second]: 'A separate edit' }, journal: [] };

  const merged = apply(firstDevice, diff(baseline, secondDevice));
  assert.equal(merged.statuses[first], 'Completed');
  assert.equal(merged.taskNotes[second], 'A separate edit');
  assert.deepEqual(merged.journal, []);
});

test('server validation rejects unknown tasks, oversized notes and mismatched journal IDs', () => {
  const id = crypto.randomUUID();
  assert.equal(parseSave({ id, changes: [{ kind: 'statuses', id: 'unknown', value: 'Completed' }] }), null);
  assert.equal(parseSave({ id, changes: [{ kind: 'taskNotes', id: first, value: 'a'.repeat(NOTE_LIMIT + 1) }] }), null);
  assert.equal(parseSave({ id, changes: [{ kind: 'journal', id: 'wrong', value: journal }] }), null);
  assert.ok(parseSave({ id, changes: [{ kind: 'journal', id: journal.id, value: journal }] }));
});
