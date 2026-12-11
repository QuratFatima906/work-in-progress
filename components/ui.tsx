'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { NOTE_LIMIT } from '@/lib/accounts/changes';
import { statusOf } from '@/lib/progress';
import { update, useProgress } from './store';

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="link" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <svg aria-hidden="true" viewBox="0 0 16 16" className="ml-1 inline size-3.5 align-[-1px]" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6.5 3.5H3v9.5h9.5V9.5M9 2.5h4.5V7M13.5 2.5 7.5 8.5" /></svg>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function Tick() {
  return (
    <span className="shrink-0">
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none"><circle cx="8" cy="8" r="8" className="fill-ink/12" /><path d="m4.75 8.25 2.25 2.25 4.25-4.75" className="stroke-soft" strokeWidth="1.25" /></svg>
      <span className="sr-only">Completed</span>
    </span>
  );
}

export function DoneButton({ id }: { id: string }) {
  const { data, ready } = useProgress();
  const done = statusOf(data, id) === 'Completed';
  return (
    <div className="flex items-center gap-4">
      <button
        className={`btn ${done ? '' : 'btn-primary'}`}
        disabled={!ready}
        onClick={() => update((d) => ({ ...d, statuses: { ...d.statuses, [id]: done ? 'Not started' : 'Completed' } }))}
      >
        {done ? 'Mark as not done' : 'Mark as done'}
      </button>
      <span role="status">{done && <span className="flex items-center gap-1 text-sm text-muted"><Tick /><span aria-hidden="true">Done</span></span>}</span>
    </div>
  );
}

export function Notes({ kind, id, label }: { kind: 'taskNotes' | 'deliverableNotes'; id: string; label: string }) {
  const { data, ready, account } = useProgress();
  return (
    <label className="block">
      <span className="label mb-1">{label}</span>
      <textarea
        className="field"
        rows={kind === 'taskNotes' ? 8 : 3}
        maxLength={account?.user ? NOTE_LIMIT : undefined}
        disabled={!ready}
        value={data[kind][id] ?? ''}
        onChange={(e) => {
          const text = e.target.value;
          update((d) => ({ ...d, [kind]: { ...d[kind], [id]: text } }));
        }}
      />
    </label>
  );
}

export function Confirm({ open, title, body, action, onConfirm, onClose }: {
  open: boolean; title: string; body: string; action: string; onConfirm: () => void; onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-xl border border-line bg-paper p-6 text-ink">
      <h2>{title}</h2>
      <p className="mt-2">{body}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn" autoFocus onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={() => { onConfirm(); onClose(); }}>{action}</button>
      </div>
    </dialog>
  );
}
