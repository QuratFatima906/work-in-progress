'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { curriculum } from '@/lib/curriculum';
import { parseData, statusOf, summary, type Data } from '@/lib/progress';
import { update, useProgress } from './store';
import { AccountLinks, CopyProgress } from './account-menu';
import { Confirm, Tick } from './ui';

import { courseData, etsySummary, replaceCourse, resetCourse, type Course } from '@/lib/course-progress';
import { EtsyNavigation } from './etsy-navigation';

const LINKS = [['/social-media-marketing', 'Overview'], ['/resources', 'Resources'], ['/journal', 'Journal']] as const;

function exportProgress(data: Data, course: Course) {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ ...courseData(data, course), course }, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${course}-progress-${new Date().toLocaleDateString('en-CA')}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Shell({ children }: { children: ReactNode }) {
  const { data, ready, message } = useProgress();
  const path = usePathname();
  const etsy = path === '/etsy' || path.startsWith('/etsy/');
  const marketing = LINKS.some(([href]) => path === href) || path.startsWith('/tasks/');
  const active = etsy || marketing;
  const course = etsy ? 'etsy' : 'marketing';
  const s = etsy ? etsySummary(data) : summary(data);
  const navLabel = etsy ? 'Days by phase' : 'Tasks by week';
  const links = marketing ? LINKS : [];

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
      const text = await f.text();
      const source = JSON.parse(text)?.course ?? 'marketing';
      if (source !== course) {
        setNotice('Nothing was imported. Choose a backup for this course.');
        return;
      }
      const r = parseData(text, true);
      if (r.ok) setIncoming(r.data);
      else setNotice(`Nothing was imported. ${r.error}`);
    } catch {
      setNotice('Nothing was imported. The file could not be read.');
    }
  }

  if (path === '/') {
    return (
      <div className="min-h-dvh bg-[#faf9f6] px-5 sm:px-8">
        <div className="mx-auto max-w-[1040px]">
          <header className="flex items-center justify-between py-6 sm:py-8">
            <span className="text-3xl font-semibold tracking-[-0.065em]">wip.</span>
            <nav aria-label="Account">
              <ul className="flex gap-5 text-sm text-soft"><AccountLinks /></ul>
            </nav>
          </header>
          <main id="main">
            {message && <p role="alert" className="my-4 rounded-lg border border-ink p-3">{message}</p>}
            <CopyProgress />
            {children}
          </main>
        </div>
      </div>
    );
  }

  const taskList = etsy ? <EtsyNavigation /> : (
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
      <button className="link min-h-8" disabled={!ready} onClick={() => exportProgress(data, course)}>Export</button>
      <button className="link min-h-8" disabled={!ready} onClick={() => file.current?.click()}>Import</button>
      <button className="link min-h-8" disabled={!ready} onClick={() => setResetting(true)}>Reset</button>
    </>
  );

  return (
    <>
      <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:z-20 focus:m-2">Skip to content</a>
      <header className="top-0 z-10 flex min-h-16 lg:sticky flex-wrap items-center justify-between gap-x-6 border-b border-line bg-paper px-5 py-3">
        <div className="flex flex-wrap items-center gap-x-5"><Link href="/" className="text-sm text-soft hover:underline">{active ? "← Back to courses" : "Courses"}</Link>
          {marketing && <Link href="/social-media-marketing" className="font-medium">{curriculum.title}</Link>}
        </div>
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-center gap-x-4 text-sm text-soft">
            {etsy && <li><Link className="block py-1.5 hover:underline" href="/etsy">Etsy overview</Link></li>}
            {links.map(([href, label]) => {
              const current = path === href;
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
      {active && <details ref={mobileMenu} className="border-b border-line md:hidden">
        <summary className="px-5 py-3 text-sm">{etsy ? 'All days' : 'All tasks'}</summary>
        <nav aria-label={navLabel} className="px-3 pb-2">{taskList}</nav>
      </details>}
      <div className={active ? "md:grid md:grid-cols-[16.25rem_minmax(0,1fr)]" : ""}>
        {active && <aside className="hidden border-r border-line md:sticky md:top-0 md:flex lg:top-16 md:h-[calc(100dvh-4rem)] md:flex-col">
          <nav ref={sidebar} aria-label={navLabel} className="min-h-0 flex-1 overflow-y-auto px-3 py-5">
            {taskList}
          </nav>
          <div className="flex flex-wrap gap-x-4 border-t border-line px-5 py-3 text-sm">{tools}</div>
        </aside>}
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[46.25rem] px-5 py-8 outline-none md:py-20">
          <div role="alert">
            {message && <p className="mb-6 rounded-lg border border-ink p-3">{message}</p>}
            {notice && <p className="mb-6 rounded-lg border border-ink p-3">{notice}</p>}
          </div>
          <CopyProgress />
          {children}
        </main>
      </div>
      {active && <footer className="flex flex-wrap gap-x-4 border-t border-line px-5 py-4 text-sm md:hidden">{tools}</footer>}
      <input ref={file} type="file" accept="application/json,.json" hidden aria-label="Progress file" onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (f) void readImport(f);
      }} />
      <Confirm open={incoming !== null} title="Replace your progress?" action="Replace" onClose={() => setIncoming(null)}
        body="The imported file replaces progress and notes for this course, including any course journal."
        onConfirm={() => { if (incoming) update((data) => replaceCourse(data, course, incoming)); }} />
      <Confirm open={resetting} title="Reset progress?" action="Reset" onClose={() => setResetting(false)}
        body="Every task in this course returns to Not started. Your notes and journal are kept."
        onConfirm={() => update((data) => resetCourse(data, course))} />
    </>
  );
}
