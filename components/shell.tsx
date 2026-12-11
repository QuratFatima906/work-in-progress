'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { curriculum } from '@/lib/curriculum';
import { parseData, resetStatuses, statusOf, summary, type Data } from '@/lib/progress';
import { update, useProgress } from './store';
import { AccountLinks, CopyProgress } from './account-menu';
import { Confirm, Tick } from './ui';

const LINKS = [['/', 'Overview'], ['/resources', 'Resources'], ['/journal', 'Journal']] as const;

function exportProgress(data: Data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `marketing-progress-${new Date().toLocaleDateString('en-CA')}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Shell({ children }: { children: ReactNode }) {
  const { data, ready, message } = useProgress();
  const path = usePathname();
  const s = summary(data);
  const sidebar = useRef<HTMLElement>(null);
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (mobileMenu.current) mobileMenu.current.open = false;
  }, [path]);
  // Keep the open task visible in the list without moving the page itself.
  useEffect(() => {
    const nav = sidebar.current;
    const row = nav?.querySelector('[aria-current="page"]');
    if (!nav || !row) return;
    const r = row.getBoundingClientRect();
    const n = nav.getBoundingClientRect();
    if (r.top < n.top || r.bottom > n.bottom) nav.scrollTop += r.top - n.top - n.height / 2;
  }, [path]);
  const file = useRef<HTMLInputElement>(null);
  const [incoming, setIncoming] = useState<Data | null>(null);
  const [resetting, setResetting] = useState(false);
  const [notice, setNotice] = useState('');

  async function readImport(f: File) {
    setNotice('');
    try {
      const r = parseData(await f.text(), true);
      if (r.ok) setIncoming(r.data);
      else setNotice(`Nothing was imported. ${r.error}`);
    } catch {
      setNotice('Nothing was imported. The file could not be read.');
    }
  }

  const taskList = (
    <>
            {curriculum.weeks.map((w) => (
              <section key={w.id} className="mb-5">
                <h2 className="flex justify-between gap-2 px-2 pb-1 text-xs font-normal text-muted">
                  <span>Week {w.week}</span>
                  <span className="tabular-nums">{w.tasks.filter((t) => statusOf(data, t.id) === 'Completed').length}/{w.tasks.length}</span>
                </h2>
                <ul>
                  {w.tasks.map((t) => {
                    const status = statusOf(data, t.id);
                    return (
                      <li key={t.id}>
                        <Link className="row" href={`/tasks/${t.id}`} aria-current={path === `/tasks/${t.id}` ? 'page' : undefined}>
                          <span className="truncate" title={t.title}>{t.title}</span>
                          {status === 'Completed' && <Tick />}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
    </>
  );
  const tools = (
    <>
      <p className="w-full text-muted tabular-nums">{s.completed}/{s.total} complete</p>
      <button className="link min-h-8" disabled={!ready} onClick={() => exportProgress(data)}>Export</button>
      <button className="link min-h-8" disabled={!ready} onClick={() => file.current?.click()}>Import</button>
      <button className="link min-h-8" disabled={!ready} onClick={() => setResetting(true)}>Reset</button>
    </>
  );

  return (
    <>
      <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:z-20 focus:m-2">Skip to content</a>
      <header className="top-0 z-10 flex min-h-16 lg:sticky flex-wrap items-center justify-between gap-x-6 border-b border-line bg-paper px-5 py-3">
        <Link href="/" className="font-medium">{curriculum.title}</Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-center gap-x-4 text-sm text-soft">
            {LINKS.map(([href, label]) => {
              const current = href === '/' ? path === '/' : path.startsWith(href);
              return (
                <li key={href}>
                  <Link href={href} aria-current={current ? 'page' : undefined} className="block py-1.5 hover:underline aria-[current=page]:font-medium aria-[current=page]:text-ink">{label}</Link>
                </li>
              );
            })}
            <AccountLinks />
          </ul>
        </nav>
      </header>
      <details ref={mobileMenu} className="border-b border-line md:hidden">
        <summary className="px-5 py-3 text-sm">All tasks</summary>
        <nav aria-label="Tasks by week" className="px-3 pb-2">{taskList}</nav>
      </details>
      <div className="md:grid md:grid-cols-[16.25rem_minmax(0,1fr)]">
        <aside className="hidden border-r border-line md:sticky md:top-0 md:flex lg:top-16 md:h-[calc(100dvh-4rem)] md:flex-col">
          <nav ref={sidebar} aria-label="Tasks by week" className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
            {taskList}
          </nav>
          <div className="flex flex-wrap gap-x-4 border-t border-line px-5 py-3 text-sm">{tools}</div>
        </aside>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[46.25rem] px-5 py-8 outline-none md:py-20">
          <div role="alert">
            {message && <p className="mb-6 rounded-lg border border-ink p-3">{message}</p>}
            {notice && <p className="mb-6 rounded-lg border border-ink p-3">{notice}</p>}
          </div>
          <CopyProgress />
          {children}
        </main>
      </div>
      <footer className="flex flex-wrap gap-x-4 border-t border-line px-5 py-4 text-sm md:hidden">{tools}</footer>
      <input ref={file} type="file" accept="application/json,.json" hidden aria-label="Progress file" onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (f) void readImport(f);
      }} />
      <Confirm open={incoming !== null} title="Replace your progress?" action="Replace" onClose={() => setIncoming(null)}
        body="The imported file replaces all current statuses, notes and journal entries."
        onConfirm={() => { if (incoming) update(() => incoming); }} />
      <Confirm open={resetting} title="Reset progress?" action="Reset" onClose={() => setResetting(false)}
        body="Every task returns to Not started. Your notes and journal are kept."
        onConfirm={() => update(resetStatuses)} />
    </>
  );
}
