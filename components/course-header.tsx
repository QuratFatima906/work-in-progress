'use client';

import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';

interface HeaderProps {
  active: boolean;
  marketing: boolean;
  navLabel: string;
  taskList: ReactNode;
  children: ReactNode;
}

export function CourseHeader({ active, marketing, navLabel, taskList, children }: HeaderProps) {
  const menu = useRef<HTMLDialogElement>(null);
  const title = marketing ? 'Social Media Marketing' : 'The Etsy Experiment';

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)');
    function closeOnDesktop() {
      if (desktop.matches) {
        menu.current?.close();
      }
    }
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  return (
    <>
      {active && (
        <header className="grid h-14 grid-cols-[44px_1fr_44px] items-center border-b border-line px-2 lg:hidden">
          <Link href="/" aria-label="Back to courses" className="grid size-11 place-items-center rounded-full active:bg-fill">
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M20 12H4m7-7-7 7 7 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <Link href={marketing ? '/social-media-marketing' : '/etsy'}
            className="grid min-h-11 min-w-0 items-center text-center text-[15px] font-medium tracking-tight">
            <span className="truncate">{title}</span>
          </Link>
          <button type="button" aria-label="Open course menu" aria-haspopup="dialog"
            className="grid size-11 place-items-center rounded-full active:bg-fill" onClick={() => menu.current?.showModal()}>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M3 8h18M3 16h18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
          <dialog data-course-menu="" ref={menu} aria-label="Course menu"
            className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-sm overflow-y-auto overscroll-contain bg-paper text-ink backdrop:bg-ink/25"
            onClick={(event) => {
              if (event.target instanceof Element && event.target.closest('a')) {
                menu.current?.close();
              }
              if (event.clientX < event.currentTarget.getBoundingClientRect().left) {
                menu.current?.close();
              }
            }}>
            <div className="sticky top-[env(safe-area-inset-top)] flex h-14 items-center justify-between border-b border-line bg-paper pr-2 pl-5">
              <span className="text-[15px] font-medium tracking-tight">{title}</span>
              <button type="button" aria-label="Close course menu" className="grid size-11 place-items-center rounded-full active:bg-fill"
                onClick={() => menu.current?.close()}>
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="m6 6 12 12M6 18 18 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div className="px-3 py-3 [&_ul]:flex-col [&_ul]:items-stretch [&_a]:flex [&_a]:min-h-11 [&_a]:items-center [&_a]:rounded-md [&_a]:px-2 [&_a:active]:bg-fill [&_a[aria-current]]:bg-fill">
              {children}
            </div>
            <nav aria-label={navLabel} className="border-t border-line px-3 pt-5 pb-8 md:hidden [&_a]:min-h-11 [&_a:active]:bg-fill [&_.truncate]:whitespace-normal">
              {taskList}
            </nav>
          </dialog>
        </header>
      )}
      <SiteHeader desktopOnly={active}>{children}</SiteHeader>
    </>
  );
}

export function SiteHeader({ children, desktopOnly = false }: { children: ReactNode; desktopOnly?: boolean }) {
  return (
    <header className={`${desktopOnly ? 'hidden lg:flex' : 'flex'} top-0 z-10 min-h-14 flex-wrap items-center justify-between gap-x-6 border-b border-line bg-paper px-5 lg:sticky lg:min-h-16`}>
      <Link href="/" aria-label="wip. — Back to courses" className="text-3xl font-semibold tracking-[-0.065em]">
        wip.
      </Link>
      {children}
    </header>
  );
}
