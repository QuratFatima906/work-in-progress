'use client';

import { useEffect, useId, useRef } from 'react';

interface CourseSettingsProps {
  disabled: boolean;
  onExport: () => void;
  onImport: () => void;
  onReset: () => void;
}

export function CourseSettings({ disabled, onExport, onImport, onReset }: CourseSettingsProps) {
  const id = useId();
  const openedAt = useRef(0);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const menu = panel.current;
    function dismiss() {
      if (menu?.matches(':popover-open')) {
        menu.hidePopover();
      }
    }
    function dismissAfterScroll() {
      if (window.scrollY !== openedAt.current) {
        dismiss();
      }
    }
    window.addEventListener('resize', dismiss);
    window.addEventListener('scroll', dismissAfterScroll);
    return () => {
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('scroll', dismissAfterScroll);
    };
  }, []);

  function select(action: () => void) {
    panel.current?.hidePopover();
    action();
  }

  return (
    <>
      <button type="button" aria-label="Course settings" popoverTarget={id} disabled={disabled}
        className="grid size-11 place-items-center rounded-lg text-muted hover:bg-fill hover:text-ink active:bg-line"
        onClick={(event) => {
          openedAt.current = window.scrollY;
          const rect = event.currentTarget.getBoundingClientRect();
          if (panel.current) {
            panel.current.toggleAttribute("data-pointer", event.detail > 0);
            panel.current.style.left = Math.max(8, rect.right - 192) + 'px';
            panel.current.style.bottom = window.innerHeight - rect.top + 4 + 'px';
          }
        }}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 2h4l.7 2.7 2.2 1.3 2.7-.7 2 3.4-2 2v2.6l2 2-2 3.4-2.7-.7-2.2 1.3L14 22h-4l-.7-2.7L7.1 18l-2.7.7-2-3.4 2-2v-2.6l-2-2 2-3.4 2.7.7 2.2-1.3Z" />
          <circle cx="12" cy="12" r="3.5" />
        </svg>
      </button>
      <div id={id} popover="auto" ref={panel} role="group" aria-label="Course settings"
        className="course-settings fixed inset-auto m-0 w-48 rounded-xl border border-line bg-paper p-1 text-sm text-ink shadow-lg
          [&_button]:block [&_button]:min-h-11 [&_button]:w-full [&_button]:rounded-lg [&_button]:px-3
          [&_button]:text-left [&_button:hover]:bg-fill [&_button:active]:bg-line">
        <button type="button" onClick={() => select(onExport)}>Export progress</button>
        <button type="button" onClick={() => select(onImport)}>Import progress</button>
        <div className="my-1 border-t border-line" />
        <button type="button" className="text-red-800" onClick={() => select(onReset)}>Reset progress</button>
      </div>
    </>
  );
}
