'use client';
import { NOTE_LIMIT } from '@/lib/accounts/changes';
import { useState } from 'react';
import { update, useProgress } from '@/components/store';
import { Confirm } from '@/components/ui';
import { curriculum } from '@/lib/curriculum';
import { JOURNAL_FIELDS, type JournalEntry } from '@/lib/progress';

import { draftKey, readDraft, storeDraft } from '@/lib/journal-drafts';
import { courseData, type Course } from '@/lib/course-progress';

function focusDate(input: HTMLInputElement | null) {
  if (input && !window.matchMedia('(any-pointer: coarse)').matches) input.focus();
}

const etsyPrompts = [
  'Product idea or shop',
  'What caught your attention?',
  'Who is the buyer?',
  'What problem does it solve?',
  'What evidence supports or challenges the idea?',
  'What will you test next?',
];

const blank = (course: Course): JournalEntry => ({
  id: course === 'etsy' ? 'etsy-' + crypto.randomUUID() : crypto.randomUUID(), date: new Date().toLocaleDateString('en-CA'),
  brand: '', hook: '', audience: '', emotion: '', technique: '', application: '',
});

export function Journal({ course = 'marketing' }: { course?: Course }) {
  const { ready, account } = useProgress();
  if (!ready || !account || account.checking) {
    return <h1>Journal</h1>;
  }
  const storageKey = draftKey(course, account?.user?.id);
  return <JournalEditor key={storageKey} course={course} storageKey={storageKey} />;
}

function JournalEditor({ course, storageKey }: { course: Course; storageKey: string }) {
  const prompts = course === 'etsy' ? etsyPrompts : curriculum.journalPrompts;
  const fields = JOURNAL_FIELDS.map((key, i) => ({ key, label: prompts[i] }));
  const { data, ready, account } = useProgress();
  const [draft, setDraft] = useState(() => readDraft(storageKey, course));
  const [recoverable, setRecoverable] = useState(true);
  const [restored, setRestored] = useState(Boolean(draft));
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState('');
  const entries = courseData(data, course).journal.sort((a, b) => b.date.localeCompare(a.date));

  function changeDraft(entry: JournalEntry) {
    setDraft(entry);
    setRecoverable(storeDraft(storageKey, entry));
  }

  function edit(entry: JournalEntry | null) {
    setError('');
    setRestored(false);
    if (!entry) {
      storeDraft(storageKey, null);
    }
    setRecoverable(true);
    setDraft(entry);
  }
  function saveDraft(entry: JournalEntry) {
    if (!fields.some((f) => entry[f.key].trim())) return setError('Fill in at least one field besides the date.');
    update((d) => ({
      ...d,
      journal: d.journal.some((e) => e.id === entry.id) ? d.journal.map((e) => (e.id === entry.id ? entry : e)) : [...d.journal, entry],
    }));
    edit(null);
  }

  return (
    <>
      <h1>Journal</h1>
      {draft ? (
        <form className="mt-6 space-y-4 border-t border-line pt-6" onSubmit={(e) => { e.preventDefault(); saveDraft(draft); }}>
          {restored && <p role="status" className="label">Draft restored from this tab.</p>}
          <label className="block"><span className="label mb-1">Date</span>
            <input ref={focusDate} className="field max-w-48" type="date" required max="9999-12-31" value={draft.date} onChange={(e) => changeDraft({ ...draft, date: e.target.value })} />
          </label>
          {fields.map((f) => (
            <label key={f.key} className="block"><span className="label mb-1">{f.label}</span>
              <textarea maxLength={account?.user ? NOTE_LIMIT : undefined} className="field" rows={f.key === 'brand' ? 1 : 3} value={draft[f.key]} onChange={(e) => changeDraft({ ...draft, [f.key]: e.target.value })} />
            </label>
          ))}
          {!recoverable && <p role="alert">Draft recovery is unavailable. Save this entry before leaving.</p>}
          {error && <p role="alert">{error}</p>}
          <div className="flex gap-3">
            <button className="btn btn-primary">Save entry</button>
            <button type="button" className="btn" onClick={() => edit(null)}>Cancel</button>
          </div>
        </form>
      ) : <button className="btn btn-primary mt-6" disabled={!ready} onClick={() => edit(blank(course))}>New entry</button>}
      {ready && entries.length === 0 && !draft && <p className="mt-8 text-muted">No entries yet.</p>}
      {entries.map((entry) => (
        <article key={entry.id} className="mt-8 border-t border-line pt-6">
          <h2 className="wrap-anywhere">{entry.brand || 'Untitled'}</h2>
          <p className="label"><time dateTime={entry.date}>{entry.date}</time></p>
          <dl className="mt-4 space-y-3">
            {fields.filter((f) => f.key !== 'brand' && entry[f.key]).map((f) => (
              <div key={f.key}><dt className="label">{f.label}</dt><dd className="whitespace-pre-wrap break-words">{entry[f.key]}</dd></div>
            ))}
          </dl>
          <div className="mt-4 flex gap-4 text-sm">
            <button className="link min-h-8" disabled={draft !== null} onClick={() => edit(entry)}>Edit</button>
            <button className="link min-h-8" disabled={draft !== null} onClick={() => setDeleting(entry.id)}>Delete</button>
          </div>
        </article>
      ))}
      <Confirm open={deleting !== null} title="Delete this entry?" body="This cannot be undone." action="Delete" onClose={() => setDeleting(null)}
        onConfirm={() => update((d) => ({ ...d, journal: d.journal.filter((e) => e.id !== deleting) }))} />
    </>
  );
}
