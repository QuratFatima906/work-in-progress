'use client';

import Link from 'next/link';
import { useProgress } from '@/components/store';
import { CourseArt } from '@/components/course-art';
import { etsySummary } from '@/lib/course-progress';
import { summary } from '@/lib/progress';

const courses = [
  {
    id: 'marketing', title: 'Social Media Marketing',
    description: 'Understanding audiences, creating content and learning how brands grow.',
    overview: '/social-media-marketing', resume: '/tasks/', progress: summary,
  },
  {
    id: 'etsy', title: 'The Etsy Experiment',
    description: 'From understanding a marketplace to building a small business of your own.',
    overview: '/etsy', resume: '/etsy/', progress: etsySummary,
  },
] as const;

function Arrow() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M4 14 14 4M4 4h10v10" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function cardState(completed: number, total: number, ready: boolean, unavailable: boolean) {
  if (!ready) {
    return ['Loading progress…', 'Open course'];
  }
  if (unavailable) {
    return ['Progress unavailable', 'Open course'];
  }
  if (completed === total) {
    return ['Completed', 'Revisit course'];
  }
  return completed ? ['In progress', 'Continue learning'] : ['Not started', 'Start learning'];
}

export default function Courses() {
  const { data, ready, unavailable = false } = useProgress();

  return (
    <>
      <div className="pt-8 pb-10 md:pt-14 md:pb-16">
        <h1 className="text-[clamp(1.75rem,9vw,2.125rem)] md:text-[clamp(2.125rem,5vw,3.5rem)] leading-[1.12] font-normal tracking-[-0.055em] text-muted">
          Always a <span className="inline-block font-semibold text-ink">work in progress.</span>
        </h1>
        <p className="mt-4 max-w-[35rem] text-pretty text-soft md:text-lg md:leading-relaxed">
          A collection of things I&apos;m learning, with structured roadmaps, curated resources and practical exercises.
        </p>
      </div>
      <section aria-labelledby="learning">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 id="learning" className="text-lg tracking-tight sm:text-xl">Currently learning</h2>
          <span className="text-sm text-muted">{String(courses.length).padStart(2, '0')} courses</span>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {courses.map((course) => {
            const { completed, total, percent, next } = course.progress(data);
            const [status, action] = cardState(completed, total, ready, unavailable);
            const href = !unavailable && completed && next ? course.resume + next.id : course.overview;

            return (
              <Link key={course.id} href={href}
                className="flex flex-col overflow-hidden rounded-xl border border-line bg-paper transition-colors duration-150 ease-out hover:border-ink/30 active:border-ink/50 [-webkit-tap-highlight-color:transparent] focus-visible:outline-offset-4 motion-reduce:transition-none">
                <CourseArt id={course.id} />
                <div className="flex flex-1 flex-col p-5 lg:p-7">
                  <h3 className="text-[1.375rem] leading-tight font-medium tracking-tight lg:text-2xl">{course.title}</h3>
                  <p className="mt-2 mb-6 max-w-[40ch] flex-1 text-pretty text-soft">{course.description}</p>
                  <div className="flex justify-between text-sm text-soft tabular-nums">
                    <span>{status}</span><span>{ready && !unavailable ? percent + '%' : '—'}</span>
                  </div>
                  <progress aria-label={course.title + ' progress'} value={ready && !unavailable ? completed : undefined}
                    max={total} className={`progress mt-2 ${course.id === 'etsy' ? '[--color-done:#995731]' : '[--color-done:#557449]'}`} />
                  <span className="mt-5 self-start text-sm font-semibold text-ink underline decoration-ink/40 underline-offset-4">
                    {action}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      <div className="flex flex-col items-center gap-3 py-10 text-sm text-muted md:py-16">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20">
          <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        More things to learn, eventually.
      </div>
      <footer className="flex justify-end border-t border-line py-6">
        <a href="https://quratt.com/" className="flex min-h-11 items-center gap-1 text-sm text-muted hover:text-ink">quratt.com <Arrow /></a>
      </footer>
    </>
  );
}
