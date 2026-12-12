import assert from 'node:assert/strict';
import test from 'node:test';
import { diff, parseSave } from '../lib/accounts/changes.ts';
import { days, phases, etsyTasks, tasks } from '../lib/curriculum.ts';
import { courseData, etsySummary, replaceCourse, resetCourse } from '../lib/course-progress.ts';
import { emptyData, parseData, summary } from '../lib/progress.ts';

test('Etsy days, task IDs and phase totals match the roadmap', () => {
  assert.equal(days.length, 14);
  assert.deepEqual(phases.map((p) => p.days.flatMap((d) => d.tasks).length), [15, 20, 15, 20]);
  days.forEach((day, i) => {
    assert.equal(day.id, 'etsy-d' + String(i + 1).padStart(2, '0'));
    assert.equal(day.tasks.length, 5);
    assert.ok(day.resources.length && day.goal && day.deliverable);
    day.tasks.forEach((task, n) => assert.equal(task.id, day.id + '-t0' + (n + 1)));
  });
});

test('resume follows the first incomplete day and ignores unrelated tasks', () => {
  const data = emptyData();
  data.statuses[tasks[0].id] = 'Completed';
  data.statuses.retired = 'Completed';
  assert.equal(etsySummary(data).completed, 0);
  for (const task of etsyTasks) {
    data.statuses[task.id] = 'Completed';
  }
  assert.equal(summary(data).completed, 1);
  assert.equal(etsySummary(data).percent, 100);
  assert.equal(etsySummary(data).next, undefined);
  data.statuses[etsyTasks[7].id] = 'Not started';
  assert.equal(etsySummary(data).next, days[1]);
  assert.equal(etsySummary(data).completed, 69);
});

test('legacy imports, sync and resets preserve the other course and notes', () => {
  const data = emptyData();
  data.statuses[etsyTasks[0].id] = 'Completed';
  data.deliverableNotes[days[0].id] = 'research';
  assert.ok(parseSave({ id: crypto.randomUUID(), changes: diff(emptyData(), data) }));
  assert.ok(parseData(JSON.stringify(data), true).ok);
  const legacy = emptyData();
  legacy.statuses[tasks[0].id] = 'Completed';
  const combined = replaceCourse(data, 'marketing', legacy);
  assert.deepEqual(courseData(combined, 'etsy'), data);
  assert.deepEqual(courseData(resetCourse(combined, 'etsy'), 'marketing'), legacy);
  assert.deepEqual(resetCourse(combined, 'etsy').deliverableNotes, data.deliverableNotes);
  assert.deepEqual(resetCourse(combined, 'marketing').statuses, data.statuses);
});

test('Etsy journal entries sync and survive legacy marketing imports independently', () => {
  const data = emptyData();
  const legacy = {
    id: crypto.randomUUID(), date: '2026-12-12', brand: 'Marketing',
    hook: '', audience: '', emotion: '', technique: '', application: '',
  };
  const etsy = { ...legacy, id: 'etsy-' + crypto.randomUUID(), brand: 'Shop' };
  data.journal = [legacy, etsy];
  assert.ok(parseSave({ id: crypto.randomUUID(), changes: diff(emptyData(), data) }));
  assert.deepEqual(courseData(data, 'marketing').journal, [legacy]);
  assert.deepEqual(courseData(data, 'etsy').journal, [etsy]);
  assert.deepEqual(replaceCourse(data, 'marketing', emptyData()).journal, [etsy]);
  assert.deepEqual(replaceCourse(data, 'etsy', emptyData()).journal, [legacy]);
});

test('both course summaries round down partial percentages', () => {
  const data = emptyData();
  data.statuses[tasks[0].id] = 'Completed';
  data.statuses[etsyTasks[0].id] = 'Completed';
  data.statuses[etsyTasks[1].id] = 'Completed';
  assert.equal(summary(data).percent, 2);
  assert.equal(etsySummary(data).percent, 2);
});
