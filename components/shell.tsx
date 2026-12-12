'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { parseData, summary, type Data } from '@/lib/progress';
import { retryGuestSave, update, useProgress } from './store';
import { AccountLinks, CopyProgress } from './account-menu';
import { Confirm } from './ui';

import { courseData, etsySummary, replaceCourse, resetCourse, type Course } from '@/lib/course-progress';
import { CourseHeader, SiteHeader } from './course-header';
import { CourseSettings } from './course-settings';
import { CourseNavigation } from './course-navigation';

function courseLinks(prefix: string) {
  return [
    [prefix || '/social-media-marketing', 'Overview'],
    [prefix + '/resources', 'Resources'],
    [prefix + '/journal', 'Journal'],
  ] as const;
}

const marketingLinks = courseLinks('');
const etsyLinks = courseLinks('/etsy');

function exportProgress(data: Data, course: Course) {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ ...courseData(data, course), course }, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${course}-progress-${new Date().toLocaleDateString('en-CA')}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Shell({ children }: { children: ReactNode }) {
  const { data, ready, message, retry, unavailable } = useProgress();
  const status = message && (
    <div role="alert" className="my-4 rounded-lg border border-line p-3 text-sm">
      <p>{message}</p>
      {retry && <button className="btn mt-2" onClick={retryGuestSave}>Retry storage</button>}
    </div>
  );
  const path = usePathname();
  const etsy = path === '/etsy' || path.startsWith('/etsy/');
  const marketing = marketingLinks.some(([href]) => path === href) || path.startsWith('/tasks/');
  const active = etsy || marketing;
  const course = etsy ? 'etsy' : 'marketing';
  const s = etsy ? etsySummary(data) : summary(data);
  const navLabel = etsy ? 'Days by phase' : 'Tasks by week';
  const links = etsy ? etsyLinks : marketingLinks;

  const sidebar = useRef<HTMLElement>(null);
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
  const [notice, setNotice] = useState<{ path: string; text: string } | null>(null);

  async function readImport(f: File) {
    setNotice(null);
    const report = (text: string) => setNotice({ path, text });
    try {
      const text = await f.text();
      const source = JSON.parse(text)?.course ?? 'marketing';
      if (source !== course) {
        report('Nothing was imported. Choose a backup for this course.');
        return;
      }
      const r = parseData(text, true);
      if (r.ok) setIncoming(r.data);
      else report(`Nothing was imported. ${r.error}`);
    } catch {
      report('Nothing was imported. The file could not be read.');
    }
  }

  if (path === '/') {
    return (
      <div className="min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] bg-[#faf9f6]">
        <SiteHeader>
          <nav aria-label="Account">
            <ul className="flex gap-4 text-sm text-soft"><AccountLinks /></ul>
          </nav>
        </SiteHeader>
        <main id="main" className="mx-auto w-[calc(100%-2.5rem)] max-w-[1040px]">
          {status}
          <CopyProgress />
          {children}
        </main>
      </div>
    );
  }

  const taskList = <CourseNavigation course={course} />;
  const progress = (
    <div className="flex items-center justify-between gap-2 border-t border-line py-1 pr-2 pl-5">
      <p className="text-sm text-muted tabular-nums">{unavailable ? 'Progress unavailable' : `${s.completed}/${s.total} complete`}</p>
      <CourseSettings
        key={course}
        disabled={!ready}
        onExport={() => exportProgress(data, course)}
        onImport={() => file.current?.click()}
        onReset={() => setResetting(true)}
      />
    </div>
  );

  return (
    <>
      <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:z-20 focus:m-2">Skip to content</a>
      <CourseHeader key={path} active={active} marketing={marketing} navLabel={navLabel} taskList={taskList}>
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-center gap-x-4 text-sm text-soft">
            {active && links.map(([href, label]) => {
              const current = path === href;
              return (
                <li key={href}>
                  <Link href={href} aria-current={current ? 'page' : undefined} className="block py-1.5 hover:text-ink aria-[current=page]:font-medium aria-[current=page]:text-ink">{label}</Link>
                </li>
              );
            })}
            <AccountLinks />
          </ul>
        </nav>
      </CourseHeader>
      <div className={active ? "md:grid md:grid-cols-[16.25rem_minmax(0,1fr)]" : ""}>
        {active && <aside className="hidden border-r border-line md:sticky md:top-0 md:flex lg:top-16 md:h-[calc(100dvh-4rem)] md:flex-col">
          <nav ref={sidebar} aria-label={navLabel} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5">
            {taskList}
          </nav>
          {progress}
        </aside>}
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[46.25rem] px-5 py-8 outline-none md:py-20">
          {status}
          <CopyProgress />
          {children}
        </main>
      </div>
      {notice?.path === path && (
        <div className="fixed bottom-16 left-3 z-20 flex w-[min(22rem,calc(100%-1.5rem))] items-center gap-2 rounded-xl border border-line bg-paper py-1 pr-1 pl-4 text-sm shadow-lg">
          <p role="alert" className="wrap-anywhere">{notice.text}</p>
          <button className="btn ml-auto shrink-0" onClick={() => setNotice(null)}>Dismiss</button>
        </div>
      )}
      {active && <footer className="md:hidden">{progress}</footer>}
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
